import { Loader2 } from 'lucide-react'
import { CADENCE, type Frequency } from '@/lib/giving/cadence'
import { CIRCLES, type Circle } from './circles'

const AMOUNT_WORDS = { monthly: 'a month', quarterly: 'a quarter', yearly: 'a year' } as const

/**
 * One giving level, set like a donor page in a concert program: its circle,
 * its name, the amount in words a reader can't mistake, what it does, and a
 * plain button saying exactly what clicking it gives.
 */
export function LevelCard({
  name,
  monthly,
  circle,
  impact,
  badge,
  frequency,
  pending,
  onGive
}: {
  name: string
  monthly: number
  circle: Circle
  impact: string
  badge: string
  frequency: Frequency
  pending: boolean
  onGive: () => void
}) {
  const c = CIRCLES[circle]
  const price = (monthly * CADENCE[frequency].months).toLocaleString()
  return (
    <article className="relative flex h-full flex-col border border-white/12 bg-white/[0.035] p-6">
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${c.rule}`} />
      <p className={`font-changa text-xs uppercase tracking-[0.25em] text-white/60 ${badge ? 'pr-24' : ''}`}>{c.label}</p>
      {/* in the corner, so every card's name and amount line up */}
      {badge && <p className="absolute right-4 top-4 rounded-full bg-blaze px-2.5 py-0.5 font-lato text-xs font-bold text-white">{badge}</p>}
      <h3 className="mt-3 font-changa text-2xl text-white leading-tight">{name}</h3>
      <p className={`mt-2 font-changa text-4xl font-bold tabular-nums ${c.amount}`}>
        ${price} <span className="font-lato text-lg font-normal text-white/70">{AMOUNT_WORDS[frequency]}</span>
      </p>
      {impact && <p className="mt-3 font-lato text-base leading-relaxed text-white/75">{impact}</p>}
      <button
        type="button"
        onClick={onGive}
        disabled={pending}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-blaze px-4 font-lato text-base font-bold text-white hover:bg-blazehover disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        Give ${price} {CADENCE[frequency].word}
      </button>
    </article>
  )
}
