'use server'

import z from 'zod'
import { headers } from 'next/headers'
import { resend } from '../../resend'
import { SQYSH_EMAIL } from '@/lib/constants/sqysh'
import { siteFeedbackSchema, type FeedbackKind, type SiteFeedbackInput } from '@/lib/schemas/site-feedback.schema'
import { siteFeedbackTemplate } from '@/lib/email-templates/site-feedback.template'
import { isBotSubmission } from '@/lib/utils/spam-guard'
import { recentFromIp } from '@/lib/utils/rate-limit'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { createLog } from '@/lib/utils/logHelper'
import type { ActionResult } from '@/app/action.types'
import { logActivity, visitorActor } from '@/lib/utils/logActivity'

const LABELS: Record<FeedbackKind, string> = { comment: 'Feedback', feature: 'Feature request', website: 'Website inquiry' }

// one visitor can't flood Sqysh's inbox
const WINDOW_MS = 60 * 60 * 1000
const MAX_PER_IP = 5

/** A message from the Sqysh widget on the public site. It goes to Sqysh, not to the orchestra's inboxes. */
export async function sendSiteFeedback(input: SiteFeedbackInput): Promise<ActionResult<null>> {
  const parsed = siteFeedbackSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: 'Check the message and try again.', fieldErrors: z.flattenError(parsed.error).fieldErrors, data: null }
  }
  const { kind, message, email, page, website, renderedAt } = parsed.data

  // a filled hidden box, or a message sent faster than anyone types: report success and let the bot leave
  if (isBotSubmission({ website, renderedAt })) return { success: true, data: null }

  const context = await getRequestContext()
  if ((await recentFromIp(context.ip, 'feedback.send', WINDOW_MS)) >= MAX_PER_IP) {
    return { success: false, error: 'That’s a lot of messages! Please try again in a little while.', data: null }
  }

  const label = LABELS[kind]
  const userAgent = (await headers()).get('user-agent') ?? ''
  const { data, error } = await resend.emails
    .send({
      from: 'The Pops Orchestra <noreply@thepopsorchestra.org>',
      to: SQYSH_EMAIL,
      ...(email ? { replyTo: email } : {}),
      subject: `[Pops ${label}] ${message.slice(0, 60)}${message.length > 60 ? '…' : ''}`,
      html: siteFeedbackTemplate({ label, message, email, page, userAgent })
    })
    .catch((e: unknown) => ({ data: null, error: e }))

  if (error || !data?.id) {
    await createLog('error', await buildLogMessage('failed to send site feedback to Sqysh', 'public', context), { kind, page, request: context }).catch(() => null)
    return { success: false, error: 'That didn’t send. Please try again.', data: null }
  }

  await logActivity(visitorActor(null, email), 'feedback.send', `sent Sqysh feedback (${label})`, { kind, page })
  return { success: true, data: null }
}
