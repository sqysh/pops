'use client'

import { useState } from 'react'
import type { MonthlyGiving } from '@/lib/actions/giving/getMonthlyGiving'
import { Panel } from './Panel'

const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const SLIDER = 'w-full accent-blaze'
const EVERY = { month: '/mo', quarter: '/qtr', year: '/yr', other: '' } as const

/**
 * Recurring giving: who gives monthly, quarterly or yearly now (from Stripe),
 * counted a month at a time, and what monthly gifts could add up to, worked
 * out from the mailing list.
 */
export function MonthlyGivingPanel({ giving, mailchimpCount }: { giving: MonthlyGiving; mailchimpCount: number }) {
  const [share, setShare] = useState(1)
  const [gift, setGift] = useState(15)
  const donors = Math.round((mailchimpCount * share) / 100)

  return (
    <Panel title="Monthly giving" badge={giving.mode === 'live' ? undefined : 'New · Preview'} id="monthly-giving">
      {giving.mode === 'test' && (
        <p className="border-b border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Practice mode: Stripe is a sandbox, so gifts here use test cards and no money moves. Visitors don’t see the Giving circles until it’s switched to live.
        </p>
      )}

      <div className="grid grid-cols-1 990:grid-cols-2 divide-y 990:divide-y-0 990:divide-x divide-neutral-200">
        <div className="px-3 py-3">
          <p className="text-2xl font-bold tabular-nums text-neutral-900">
            {money(giving.monthly)}
            <span className="text-sm font-normal text-neutral-600"> a month</span>
          </p>
          <p className="mt-0.5 text-neutral-600">
            from {giving.donors.length} recurring {giving.donors.length === 1 ? 'donor' : 'donors'} · {money(giving.monthly * 12)} a year
          </p>
          {!giving.ok && <p className="mt-2 text-xs text-red-700">Stripe couldn’t be reached just now.</p>}
          {giving.donors.length > 0 && (
            <ul className="mt-3 divide-y divide-neutral-200 border-y border-neutral-200">
              {giving.donors.slice(0, 5).map((d) => (
                <li key={`${d.email}-${d.since}`} className="flex items-baseline justify-between gap-3 py-1.5">
                  <span className="min-w-0 truncate text-neutral-900">
                    {d.name}
                    {d.rank && <span className="text-neutral-500"> · {d.rank}</span>}
                  </span>
                  <span className="shrink-0 tabular-nums text-neutral-700">
                    {money(d.gift)}
                    {EVERY[d.every]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-3 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-700">What if</p>
          <label className="mt-2 block text-neutral-700">
            <span className="flex justify-between">
              <span>Mailing list who give monthly</span>
              <strong className="tabular-nums text-neutral-900">{share}%</strong>
            </span>
            <input type="range" min={0.5} max={5} step={0.5} value={share} onChange={(e) => setShare(Number(e.target.value))} className={SLIDER} />
          </label>
          <label className="mt-2 block text-neutral-700">
            <span className="flex justify-between">
              <span>Their monthly gift</span>
              <strong className="tabular-nums text-neutral-900">{money(gift)}</strong>
            </span>
            <input type="range" min={5} max={100} step={5} value={gift} onChange={(e) => setGift(Number(e.target.value))} className={SLIDER} />
          </label>
          <p className="mt-3 text-neutral-700">
            {donors.toLocaleString()} of your {mailchimpCount.toLocaleString()} subscribers giving {money(gift)} a month is{' '}
            <strong className="text-lg tabular-nums text-neutral-900">{money(donors * gift * 12)}</strong> a year, every year, without asking again.
          </p>
        </div>
      </div>
    </Panel>
  )
}
