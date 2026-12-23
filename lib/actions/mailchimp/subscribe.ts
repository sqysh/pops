'use server'

import z from 'zod'
import crypto from 'crypto'
import { createLog } from '@/lib/utils/logHelper'
import getInterestsMapping from '@/lib/utils/mailchimp.getInterestsMapping'
import { subscribeUser } from '@/lib/utils/mailchimp.subscribeUser'
import { ActionResult } from '@/app/action.types'
import { NewsletterFormInput, newsletterSchema } from '@/lib/schemas/newsletter.schema'
import { isBotSubmission } from '@/lib/utils/spam-guard'
import { recentFromIp } from '@/lib/utils/rate-limit'
import { getRequestContext } from '@/lib/utils/parseUserAgent'
import { logActivity, visitorActor } from '@/lib/utils/logActivity'

// people are added straight to the list with no confirmation email, so one
// visitor must not be able to sign up address after address
const WINDOW_MS = 60 * 60 * 1000
const MAX_PER_IP = 5

const INTEREST_IDS = ['05e5e5fd1e', '23e4855071', 'f02e8752c1', '4d63e535d9']
const PRIVACY_INTEREST_ID = '21dd6933b9'
const NEW_PATRON_INTEREST_ID = '2b3f9c51d8'

/** Errors are page content ids (subscribe page, 'Form Messages'); the form shows them with msg(). */
export async function subscribeToMailchimp(data: NewsletterFormInput): Promise<ActionResult<null>> {
  const parsed = newsletterSchema.safeParse(data)

  if (!parsed.success) {
    return {
      success: false,
      error: 'newsletter_error_check_fields',
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      data: null
    }
  }

  const {
    email,
    firstName,
    lastName,
    phoneNumber,
    addr1,
    city,
    state,
    zip,
    isOption1,
    isOption2,
    isOption3,
    isOption4,
    isNewPatron,
    agreedToPrivacyStatement,
    website,
    renderedAt
  } = parsed.data

  // nobody fills in a name, address and interests inside two seconds, so report
  // success without writing anything and let the bot leave
  if (isBotSubmission({ website, renderedAt })) {
    return { success: true, data: null }
  }

  const context = await getRequestContext()
  if ((await recentFromIp(context.ip, 'newsletter.subscribe', WINDOW_MS)) >= MAX_PER_IP) {
    return { success: false, error: 'newsletter_error_too_many', data: null }
  }

  const API_KEY = process.env.MAILCHIMP_API_KEY
  const LIST_ID = process.env.MAILCHIMP_LIST_ID

  if (!API_KEY || !LIST_ID) {
    await createLog('error', 'Mailchimp subscribe attempted with missing environment variables', {
      hasApiKey: !!API_KEY,
      hasListId: !!LIST_ID
    }).catch(() => null)

    return { success: false, error: 'newsletter_error_unavailable', data: null }
  }

  const DATACENTER = API_KEY.split('-')[1]
  const BASE_URL = `https://${DATACENTER}.api.mailchimp.com/3.0/lists/${LIST_ID}`

  const hash = crypto.createHash('md5').update(email).digest('hex')

  const lookup = await fetch(`${BASE_URL}/members/${hash}`, {
    method: 'GET',
    headers: {
      Authorization: `apikey ${API_KEY}`,
      'Content-Type': 'application/json'
    }
  }).catch(() => null)

  if (!lookup) {
    return { success: false, error: 'newsletter_error_unreachable', data: null }
  }

  const lookupBody = await lookup.json().catch(() => null)

  if (lookup.ok) {
    return {
      success: false,
      error: 'newsletter_error_already_subscribed',
      data: null,
      fieldErrors: { email: ['newsletter_error_already_subscribed'] }
    }
  }

  const permanentlyDeleted = lookup.status === 400 && lookupBody?.detail?.includes('permanently deleted')

  // 404 means no such member, which is the happy path for a new subscriber
  if (lookup.status !== 404 && !permanentlyDeleted) {
    await createLog('error', `Mailchimp member lookup failed with ${lookup.status}`, {
      status: lookup.status,
      detail: lookupBody?.detail ?? null
    }).catch(() => null)

    return { success: false, error: 'newsletter_error_unreachable', data: null }
  }

  const user = { firstName, lastName, email, phoneNumber }
  const address = { addr1, city, state, zip }

  const interestMapping = await getInterestsMapping(
    isOption1,
    isOption2,
    isOption3,
    isOption4,
    agreedToPrivacyStatement,
    isNewPatron,
    INTEREST_IDS,
    PRIVACY_INTEREST_ID,
    NEW_PATRON_INTEREST_ID
  )

  const subscribeResult = await subscribeUser(interestMapping, API_KEY, DATACENTER, LIST_ID, address, user).catch(
    async (error: unknown) => {
      const err = error instanceof Error ? error : new Error(String(error))

      await createLog('error', `Subscribing to Mailchimp failed: ${err.message}`, {
        errorStack: err.stack ?? null,
        errorMessage: err.message,
        errorName: err.name,
        email,
        timestamp: new Date().toISOString()
      }).catch(() => null)

      return null
    }
  )

  if (!subscribeResult) {
    return { success: false, error: 'newsletter_error_subscribe_failed', data: null }
  }

  await logActivity(visitorActor(`${firstName} ${lastName}`, email), 'newsletter.subscribe', 'joined the mailing list', {
    email,
    isNewPatron,
    interests: [isOption1, isOption2, isOption3, isOption4]
  })

  return { success: true, data: null }
}
