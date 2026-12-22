'use server'

import { z } from 'zod'
import { headers } from 'next/headers'
import { stripe, stripeMode } from '@/lib/stripe'
import { CADENCE, type Frequency } from '@/lib/giving/cadence'
import { createLog } from '@/lib/utils/logHelper'
import { recentFromIp } from '@/lib/utils/rate-limit'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'

const giftSchema = z.object({
  // whole dollars a month: $5 to $10,000
  monthly: z.number().int().min(5).max(10000),
  frequency: z.enum(['monthly', 'quarterly', 'yearly']),
  rank: z.string().trim().max(40)
})


// a donor starts one checkout, maybe two; a burst is a bot
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_IP = 10

/**
 * Starts a recurring gift on Stripe's checkout: a rank's monthly amount,
 * billed monthly, quarterly (three months' worth) or yearly (twelve), renewing
 * until the donor stops it. One-time gifts are CueBox's. Returns the
 * checkout's address for the page to open. Public: anyone giving can call it.
 */
export async function startGift(input: { monthly: number; frequency: Frequency; rank: string }) {
  const parsed = giftSchema.safeParse(input)
  if (!parsed.success) return { success: false as const, error: 'That gift couldn’t be read. Please choose a rank again.' }
  if (!stripe) return { success: false as const, error: 'Giving online isn’t set up yet. Please call 941-926-7677.' }

  const context = await getRequestContext()
  if ((await recentFromIp(context.ip, 'started a gift', WINDOW_MS)) >= MAX_PER_IP)
    return { success: false as const, error: 'Too many tries. Please wait a few minutes.' }

  const { monthly, frequency, rank } = parsed.data
  const cadence = CADENCE[frequency]
  const amount = monthly * cadence.months
  const h = await headers()
  const origin = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`
  const name = `${rank ? `${rank}: ` : ''}${cadence.word[0].toUpperCase()}${cadence.word.slice(1)} gift to The Pops Orchestra`

  const session = await stripe.checkout.sessions
    .create({
      mode: 'subscription',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: amount * 100,
            product_data: { name },
            recurring: { interval: cadence.interval, interval_count: cadence.count }
          }
        }
      ],
      // the donor's name and address, for their receipt and the orchestra's records
      billing_address_collection: 'required',
      subscription_data: { metadata: { source: 'website', rank, frequency } },
      metadata: { source: 'website', rank, frequency },
      success_url: `${origin}/donate?gift=thanks`,
      cancel_url: `${origin}/donate?gift=cancelled`
    })
    .catch(() => null)

  if (!session?.url) return { success: false as const, error: 'The checkout couldn’t open. Please try again.' }
  await createLog('info', await buildLogMessage(`started a gift: $${amount} ${frequency}${rank ? ` as ${rank}` : ''} (${stripeMode()})`, 'public', context), {
    amount,
    frequency,
    rank,
    mode: stripeMode(),
    request: context
  }).catch(() => null)
  return { success: true as const, url: session.url }
}
