import 'server-only'
import Stripe from 'stripe'

/*
 * The orchestra's Stripe account, connected through the Vercel Marketplace
 * (stripe-almond-pocket). Until it's claimed and given live keys it's a
 * sandbox: test cards only, and no money moves.
 */

const key = process.env.STRIPE_SECRET_KEY

export const stripe = key ? new Stripe(key) : null

/** Whether gifts are real (live) or practice (test), read from the key itself; null without Stripe. */
export const stripeMode = (): 'live' | 'test' | null => (!key ? null : key.startsWith('sk_live_') ? 'live' : 'test')
