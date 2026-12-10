'use server'

import z from 'zod'
import { revalidateTag } from 'next/cache'
import { resend } from '../../resend'
import { buildLogMessage, getRequestContext } from '@/app/utils/parseUserAgent'
import { detectSpam } from '@/app/utils/detectSpam'
import { isBotSubmission } from '@/app/lib/utils/spam-guard'
import { recentFromIp } from '@/app/lib/utils/rate-limit'
import { ActionResult } from '@/app/action.types'
import { QuestionFormInput, questionSchema } from '../../schemas/question.schema'
import prisma from '@/prisma/client'
import { createLog } from '@/app/utils/logHelper'
import { contactSubmissionTemplate } from '../../email-templates/contact-submission'

// a flood of submissions fills the inbox and the database, and each one sends an email
const WINDOW_MS = 60 * 60 * 1000
const MAX_PER_EMAIL = 3
const MAX_PER_IP = 5
const MAX_IN_TOTAL = 30

/** Errors are page content ids (contact page, 'Form Messages'); the form shows them with msg(). */
export async function createQuestion(data: QuestionFormInput): Promise<ActionResult<null>> {
  const parsed = questionSchema.safeParse(data)

  if (!parsed.success) {
    return {
      success: false,
      error: 'contact_error_check_fields',
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      data: null
    }
  }

  const { name, email, message, website, renderedAt } = parsed.data

  // a filled hidden box, or a submission faster than anyone can read and type:
  // report success without writing anything and let the bot leave
  if (isBotSubmission({ website, renderedAt })) {
    return { success: true, data: null }
  }

  const context = await getRequestContext()
  const since = new Date(Date.now() - WINDOW_MS)
  const [fromThisEmail, fromThisIp, inTotal] = await Promise.all([
    prisma.question.count({ where: { email: { equals: email, mode: 'insensitive' }, createdAt: { gte: since } } }),
    recentFromIp(context.ip, 'new question submitted by', WINDOW_MS),
    // held-back junk does not use up the room meant for real people
    prisma.question.count({ where: { createdAt: { gte: since }, isPotentialSpam: false } })
  ]).catch(() => [0, 0, 0])

  if (fromThisEmail >= MAX_PER_EMAIL || fromThisIp >= MAX_PER_IP || inTotal >= MAX_IN_TOTAL) {
    return { success: false, error: 'contact_error_too_many', data: null }
  }

  const isPotentialSpam = detectSpam(message)

  const question = await prisma.question
    .create({
      data: { name, email, message, isPotentialSpam }
    })
    .catch(() => null)

  if (!question) {
    await createLog('error', await buildLogMessage(`failed to create question from "${name}"`, 'public', context), {
      error: 'Prisma create failed',
      name,
      email,
      request: context
    }).catch(() => null)

    return { success: false, error: 'contact_error_save_failed', data: null }
  }

  await createLog('info', await buildLogMessage(`new question submitted by "${question.name}"`, 'public', context), {
    questionId: question.id,
    name: question.name,
    email: question.email,
    isPotentialSpam,
    request: context
  }).catch(() => null)

  // junk is kept (so a real message caught by mistake can still be found) but
  // never reaches the inbox, the Questions page or the dashboard
  if (isPotentialSpam) return { success: true, data: null }

  await resend.emails
    .send({
      from: 'New Contact Submission <info@thepopsorchestra.org>',
      to: ['info@thepopsorchestra.org'],
      subject: 'New contact form submission',
      html: contactSubmissionTemplate(name)
    })
    .catch(() => null)

  revalidateTag('dashboard', '')

  return { success: true, data: null }
}
