import { z } from 'zod'
import { spamGuardFields } from './spam-guard.schema'

// 'website' is someone asking Sqysh about a website of their own
export const FEEDBACK_KINDS = ['comment', 'feature', 'website'] as const
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number]

/** A message from the Sqysh widget on the public site, for Sqysh rather than the orchestra. */
export const siteFeedbackSchema = z
  .object({
    kind: z.enum(FEEDBACK_KINDS),
    message: z.string().trim().min(1, 'Write a message first').max(3000),
    // optional for feedback, only so there's someone to reply to
    email: z
      .union([z.literal(''), z.email('Please enter a valid email address').trim().toLowerCase()])
      .optional()
      .default(''),
    page: z.string().trim().max(500).optional().default(''),
    ...spamGuardFields
  })
  // a website inquiry is no use without a way to answer it
  .refine((data) => data.kind !== 'website' || data.email !== '', { path: ['email'], message: 'Add your email so I can get back to you' })

export type SiteFeedbackInput = z.input<typeof siteFeedbackSchema>
