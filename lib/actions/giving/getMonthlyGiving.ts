'use server'

import type Stripe from 'stripe'
import { stripe, stripeMode } from '@/lib/stripe'
import { requireStaff } from '@/lib/auth/guards'

export interface MonthlyDonor {
  name: string
  email: string
  /** Dollars a month, whatever their schedule (a yearly gift counts a twelfth). */
  amount: number
  /** What they give each time, and how often. */
  gift: number
  every: 'month' | 'quarter' | 'year' | 'other'
  rank: string
  since: string
}

export interface MonthlyGiving {
  mode: 'live' | 'test' | null
  donors: MonthlyDonor[]
  /** Dollars a month, from every active recurring gift. */
  monthly: number
  /** False when Stripe couldn't be reached. */
  ok: boolean
}

/** The recurring gifts running now (monthly, quarterly, yearly), straight from Stripe, newest first, for the dashboard. */
export async function getMonthlyGiving(): Promise<MonthlyGiving> {
  const gate = await requireStaff()
  if (gate.ok === false) throw new Error(gate.error)
  const mode = stripeMode()
  if (!stripe) return { mode, donors: [], monthly: 0, ok: true }

  const subs = await stripe.subscriptions
    .list({ status: 'active', limit: 100, expand: ['data.customer'] })
    .catch(() => null)
  if (!subs) return { mode, donors: [], monthly: 0, ok: false }

  const donors = subs.data
    .map((s) => {
      const customer = s.customer as Stripe.Customer | Stripe.DeletedCustomer
      const price = s.items.data[0]?.price
      const recurring = price?.recurring
      if (!recurring) return null
      const months = recurring.interval === 'year' ? 12 * recurring.interval_count : recurring.interval === 'month' ? recurring.interval_count : 0
      if (!months) return null
      const gift = ((price.unit_amount ?? 0) * (s.items.data[0]?.quantity ?? 1)) / 100
      return {
        name: ('name' in customer && customer.name) || 'A donor',
        email: ('email' in customer && customer.email) || '',
        amount: gift / months,
        gift,
        every: months === 1 ? 'month' : months === 3 ? 'quarter' : months === 12 ? 'year' : 'other',
        rank: s.metadata?.rank ?? '',
        since: new Date(s.created * 1000).toISOString()
      }
    })
    .filter((d) => d !== null)
    .sort((a, b) => b.since.localeCompare(a.since))

  return { mode, donors, monthly: donors.reduce((sum, d) => sum + d.amount, 0), ok: true }
}
