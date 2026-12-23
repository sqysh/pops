'use server'

import { UserRole } from '@prisma/client'
import prisma from '@/prisma/client'
import { studioPresentTemplate } from '../../email-templates/studio-present.template'
import { getActor } from './getActor'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { createLog } from '@/lib/utils/logHelper'
import { resend } from '../../resend'
import { denied, requireSuper } from '@/lib/auth/guards'
import { CONDUCTOR_STUDIO_FROM } from '@/lib/constants/studio-access'
import { SQYSH_EMAIL } from '@/lib/constants/sqysh'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

/**
 * Sends the surprise email that hands Studio to the conductor, with its link
 * to the present. Super users only, to the conductor accounts on file (no
 * address is typed in). Before Studio opens to them (CONDUCTOR_STUDIO_FROM),
 * Resend holds it and delivers it at that moment.
 */
export async function sendStudioPresent() {
  const gate = await requireSuper()
  if (gate.ok === false) return denied(gate)

  const to = await prisma.user.findMany({ where: { role: UserRole.CONDUCTOR }, select: { email: true, firstName: true } }).catch(() => [])
  const recipients = to.filter((u): u is { email: string; firstName: string | null } => !!u.email)
  if (!recipients.length) return { success: false as const, error: 'There is no conductor account to send it to.' }

  // held until Studio opens to them, so the link works when it arrives
  const scheduledAt = CONDUCTOR_STUDIO_FROM.getTime() > Date.now() ? CONDUCTOR_STUDIO_FROM.toISOString() : undefined
  const [actor, context] = await Promise.all([getActor(), getRequestContext()])
  const sent: string[] = []
  for (const user of recipients) {
    const { error } = await resend.emails.send({
      from: 'The Pops Orchestra <noreply@thepopsorchestra.org>',
      to: user.email,
      bcc: [SQYSH_EMAIL],
      subject: 'A present for you 🎁',
      html: studioPresentTemplate(user.firstName?.trim() || 'Hello'),
      scheduledAt
    })
    if (error)
      await createLog('error', await buildLogMessage(`failed to send the Studio present email to ${user.email}`, actor, context), {
        email: user.email,
        sentBy: actor,
        scheduledAt,
        request: context
      }).catch(() => null)
    else
      await logActivity(
        staffActor(gate),
        'present.send',
        `${scheduledAt ? `scheduled the Studio present email for ${scheduledAt} to` : 'sent the Studio present email to'} ${user.email}`,
        { email: user.email, scheduledAt }
      )
    if (!error) sent.push(user.email)
  }

  if (!sent.length) return { success: false as const, error: 'The email couldn’t be sent. Try again in a moment.' }
  return { success: true as const, sent, scheduledAt: scheduledAt ?? null }
}
