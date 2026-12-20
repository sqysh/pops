'use server'

import { UserRole } from '@prisma/client'
import prisma from '@/prisma/client'
import { studioPresentTemplate } from '../../email-templates/studio-present.template'
import { getActor } from './getActor'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { createLog } from '@/lib/utils/logHelper'
import { resend } from '../../resend'
import { denied, requireSuper } from '@/lib/auth/guards'
import { canUseStudio } from '@/lib/constants/studio-access'
import { SQYSH_EMAIL } from '@/lib/constants/sqysh'

/**
 * Sends the surprise email that hands Studio to the conductor, with its link
 * to the present. Super users only, to the conductor accounts on file (no
 * address is typed in), and only once they can open Studio.
 */
export async function sendStudioPresent() {
  const gate = await requireSuper()
  if (gate.ok === false) return denied(gate)

  if (!canUseStudio(UserRole.CONDUCTOR))
    return { success: false as const, error: 'Studio isn’t open to the conductor yet, so the present couldn’t be opened. Open it to them first.' }

  const to = await prisma.user.findMany({ where: { role: UserRole.CONDUCTOR }, select: { email: true, firstName: true } }).catch(() => [])
  const recipients = to.filter((u): u is { email: string; firstName: string | null } => !!u.email)
  if (!recipients.length) return { success: false as const, error: 'There is no conductor account to send it to.' }

  const [actor, context] = await Promise.all([getActor(), getRequestContext()])
  const sent: string[] = []
  for (const user of recipients) {
    const { error } = await resend.emails.send({
      from: 'The Pops Orchestra <noreply@thepopsorchestra.org>',
      to: user.email,
      bcc: [SQYSH_EMAIL],
      subject: 'A present for you 🎁',
      html: studioPresentTemplate(user.firstName?.trim() || 'Hello')
    })
    await createLog(
      error ? 'error' : 'info',
      await buildLogMessage(`${error ? 'failed to send' : 'sent'} the Studio present email to ${user.email}`, actor, context),
      { email: user.email, sentBy: actor, request: context }
    ).catch(() => null)
    if (!error) sent.push(user.email)
  }

  if (!sent.length) return { success: false as const, error: 'The email couldn’t be sent. Try again in a moment.' }
  return { success: true as const, sent }
}
