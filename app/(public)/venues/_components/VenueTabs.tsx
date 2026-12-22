'use client'

import { useRef, useSyncExternalStore } from 'react'
import type { LiveVenue } from '@/lib/studio/live'
import { VenuePanel } from './VenuePanel'
import { shortName, venueSlug } from './venue-maps'

// the open venue lives in the address (/venues#neel), so a concert page or a shared link can open one directly
const watchHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}
const readHash = () => {
  try {
    return decodeURIComponent(window.location.hash.slice(1))
  } catch {
    // a malformed address opens the first venue
    return ''
  }
}

/**
 * The venues one at a time: a tab for each across the top, and the open
 * venue's photo, details and seat map below. Arrow keys move between tabs.
 */
export function VenueTabs({ venues, label }: { venues: LiveVenue[]; label: string }) {
  const hash = useSyncExternalStore(watchHash, readHash, () => '')
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const active = Math.max(
    0,
    venues.findIndex((v) => venueSlug(v.name) === hash)
  )

  const open = (i: number, focus = false) => {
    const url = `${window.location.pathname}${window.location.search}#${venueSlug(venues[i].name)}`
    // Studio's editor shows this block too; only the public page keeps its place in the address
    if (!window.location.pathname.startsWith('/admin')) window.history.replaceState(window.history.state, '', url)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    if (focus) tabs.current[i]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = venues.length - 1
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    open(next, true)
  }

  if (!venues.length) return null
  const venue = venues[active]

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex overflow-x-auto border-b border-white/10 -mx-4 px-4 760:mx-0 760:px-0 [scrollbar-width:none]"
      >
        {venues.map((v, i) => (
          <button
            key={v.id}
            ref={(el) => {
              tabs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`venue-tab-${v.id}`}
            aria-selected={i === active}
            aria-controls={`venue-panel-${v.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => open(i)}
            className={`shrink-0 whitespace-nowrap font-changa text-xs 430:text-sm uppercase tracking-[0.15em] px-4 py-4 border-b-2 -mb-px transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white ${
              i === active ? 'border-blaze text-white' : 'border-transparent text-white/55 hover:text-white'
            }`}
          >
            {shortName(v.name)}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`venue-panel-${venue.id}`} aria-labelledby={`venue-tab-${venue.id}`} className="pt-8 760:pt-10">
        <VenuePanel key={venue.id} venue={venue} />
      </div>
    </div>
  )
}
