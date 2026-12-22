'use client'

import { useState, useTransition } from 'react'
import { useSearchParams } from 'next/navigation'
import { Heart } from 'lucide-react'
import { startGift } from '@/lib/actions/giving/startGift'
import type { Frequency } from '@/lib/giving/cadence'
import type { BlockContent } from '@/lib/studio/define'
import type { giving } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'
import { FrequencySwitch } from './giving/FrequencySwitch'
import { CIRCLES, type Circle } from './giving/circles'
import { LevelCard } from './giving/LevelCard'

type Content = BlockContent<typeof giving>

/**
 * Recurring giving in circles, like the donor pages of a concert program: each
 * level a card with its amount in plain words and a button that says exactly
 * what it gives, repriced monthly, quarterly or yearly, each starting Stripe's
 * checkout.
 * One-time gifts stay with CueBox. While Stripe is a sandbox the block shows
 * only to the orchestra (in the editor and previews), marked as practice, so
 * no visitor meets a test checkout.
 */
export function Giving({ block, live, staff }: BlockProps) {
  const c = block.content as Content
  const gift = useSearchParams().get('gift')
  const start = block.variant.start as Frequency
  const [frequency, setFrequency] = useState<Frequency>(start === 'quarterly' || start === 'yearly' ? start : 'monthly')
  const [giving, setGiving] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  const mode = live?.giving
  if (mode !== 'live' && !staff) return null

  // levels with a name and an amount, in the order they were typed
  const levels = (c.levels ?? [])
    .map((l) => ({ ...l, monthly: parseInt(l.amount.replace(/[^\d]/g, ''), 10), ring: l.circle as Circle }))
    .filter((l) => l.name.trim() && l.monthly >= 5 && CIRCLES[l.ring])

  const give = (rank: (typeof levels)[number]) =>
    startTransition(async () => {
      setError(null)
      setGiving(rank.id)
      const result = await startGift({ monthly: rank.monthly, frequency, rank: rank.name })
      if (result.success === false) {
        setGiving(null)
        return setError(result.error)
      }
      window.location.assign(result.url)
    })

  const headingId = `${block.id}-heading`
  return (
    <section aria-labelledby={c.heading ? headingId : undefined} className="bg-black px-4 760:px-6 py-16 760:py-20 text-white">
      <div className="mx-auto max-w-6xl">
        {mode !== 'live' && (
          <p className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2 border border-amber-400/40 bg-amber-400/10 px-3 py-2 font-lato text-xs text-amber-200">
            <span className="rounded-full bg-amber-400 px-2.5 py-0.5 font-bold uppercase tracking-wider text-black">Preview · not live yet</span>
            Only the orchestra sees this. Pick any level and use card 4242 4242 4242 4242, any future date and any CVC. No money moves.
          </p>
        )}

        {/* centered, the switch under it */}
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          {c.eyebrow && <p className="mb-3 font-changa text-xs uppercase tracking-[0.35em] text-blaze-text">{c.eyebrow}</p>}
          {c.heading && (
            <h2 id={headingId} className="font-changa text-4xl 760:text-5xl font-bold leading-tight">
              {c.heading}
            </h2>
          )}
          {c.intro && <p className="mt-4 font-lato text-lg text-white/75 leading-relaxed">{c.intro}</p>}
          {gift !== 'thanks' && (
            <div className="mt-8">
              <FrequencySwitch value={frequency} onChange={setFrequency} />
            </div>
          )}
        </div>

        {gift === 'thanks' ? (
          <p role="status" className="mx-auto mt-10 flex max-w-xl gap-3 border border-blaze/40 bg-blaze/10 p-5 font-lato text-white">
            <Heart className="mt-0.5 h-5 w-5 shrink-0 text-blaze-text" aria-hidden="true" />
            {c.thanks || 'Thank you! Your gift keeps the music playing. A receipt is on its way to your email.'}
          </p>
        ) : (
          <>
            {gift === 'cancelled' && <p className="mt-6 font-lato text-sm text-white/70">No gift was made. You can choose a level whenever you’re ready.</p>}
            <ul role="list" className="mt-10 grid grid-cols-1 760:grid-cols-2 1200:grid-cols-4 gap-5">
              {levels.map((l) => (
                <li key={l.id}>
                  <LevelCard
                    name={l.name}
                    monthly={l.monthly}
                    circle={l.ring}
                    impact={l.impact}
                    badge={l.badge}
                    frequency={frequency}
                    pending={giving === l.id}
                    onGive={() => give(l)}
                  />
                </li>
              ))}
            </ul>
            {error && (
              <p role="alert" className="mt-4 font-lato text-sm text-red-300">
                {error}
              </p>
            )}
            {(c.perks ?? []).length > 0 && (
              <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-2 font-lato text-sm text-white/70">
                {c.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-blaze" aria-hidden="true" />
                    {perk}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  )
}
