'use client'

import { useEffect, useRef } from 'react'
import type { ListedConcert } from '@/lib/utils/concert-selection'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/concerts'
import { ConcertCard } from './ConcertCard'

interface Props {
  concerts: ListedConcert[]
  /** CueBox couldn't be reached, which isn't the same as having no concerts. */
  failed: boolean
  /** The concerts page's wording (Studio's Concerts block passes its own button text this way). */
  content?: unknown
  /** The line under "No concerts found", in place of the wording's. */
  empty?: string
}

/** The concerts page's list: a card per concert with every performance and its tickets, or why there's nothing to show. */
export function ConcertList({ concerts, failed, content, empty }: Props) {
  const { t } = pageCopy(content, pageContent)
  const cardRefs = useRef<Record<string, HTMLElement | null>>({})

  // /concerts?ref=<concert name> (the home page's season lineup) scrolls to that concert.
  // Read from the address after loading, so a static page showing this list still builds.
  useEffect(() => {
    const concertName = new URLSearchParams(window.location.search).get('ref')
    const target = concertName && cardRefs.current[concertName]
    if (!target) return
    const timer = setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    return () => clearTimeout(timer)
  }, [])

  if (concerts.length > 0)
    return (
      <div className="max-w-5xl mx-auto px-4 760:px-6">
        {concerts.map(({ event, instances }, i) => (
          <ConcertCard
            key={event.id}
            event={event}
            index={i}
            instances={instances}
            content={content}
            ref={(node: HTMLElement | null) => {
              cardRefs.current[event.name] = node
            }}
          />
        ))}
      </div>
    )

  if (failed)
    return (
      <div role="status" className="flex flex-col items-center justify-center py-32 gap-4 text-center px-6">
        <p className="font-changa text-2xl text-white">{t('concerts_error_heading')}</p>
        <p className="font-lato text-base text-white/70 max-w-md">
          {t('concerts_error_message', { phone: t('concerts_footer_phone') })}
        </p>
      </div>
    )

  return (
    <div className="flex flex-col items-center justify-center py-40 gap-4 text-center px-6">
      <p className="font-changa text-2xl text-white/60">{t('concerts_empty_heading')}</p>
      <p className="font-lato text-base text-white/60">{empty ?? t('concerts_empty_message')}</p>
    </div>
  )
}
