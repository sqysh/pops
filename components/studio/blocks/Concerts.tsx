'use client'

import { ConcertList } from '@/app/(public)/concerts/_components/ConcertList'
import { SeriesGrid, SeriesHeading } from '@/app/(public)/sundays-at-neel/_components/SeriesGrid'
import type { BlockContent } from '@/lib/studio/define'
import type { concerts } from '@/lib/studio/blocks'
import { SeasonDates } from '@/app/(public)/(home)/_components/SeasonDates'
import { blockConcerts, performanceDates, upcoming } from '@/lib/utils/concert-selection'
import { linksToHiddenPage } from './hidden'
import type { BlockProps } from '../types'
import { packagesFollow } from './series'

type Content = BlockContent<typeof concerts>

const EMPTY = 'No concerts on sale right now. Check back soon.'

/**
 * Concerts from CueBox. Cards are the Sundays@Neel page's: each concert's
 * artwork, its first performance and a ticket button. Rows are the concerts
 * page's: every performance of each concert, with its tickets.
 */
export function Concerts({ block, doc, live }: BlockProps) {
  const c = block.content as Content
  const listed = blockConcerts(block.content, live)
  const headingId = `${block.id}-heading`

  // the home page's season: the title artwork and gold lines, then a card per concert still to come
  if (block.variant.layout === 'lineup') {
    const linked = !linksToHiddenPage('/concerts', live)
    const concerts = listed
      .flatMap(({ event, instances }) => {
        const next = upcoming(instances)
        return next.length ? [{ first: next[0].startsAt, name: event.name, date: performanceDates(next), image: event.publicImageUrl }] : []
      })
      .sort((a, b) => new Date(a.first).getTime() - new Date(b.first).getTime())
      .map(({ name, date, image }) => ({ name, date, image, href: linked ? `/concerts?ref=${encodeURIComponent(name)}` : null }))
    return (
      <SeasonDates
        concerts={concerts}
        text={{ eyebrow: c.eyebrow, titleImage: c.titleImage.src, titleAlt: c.titleImage.alt, taglines: c.taglines, intro: c.intro, heading: c.heading }}
      />
    )
  }

  if (block.variant.layout === 'rows')
    return (
      <>
        {(c.heading || c.intro) && (
          <div className="max-w-5xl mx-auto px-4 760:px-6 pb-10">
            {c.heading && (
              <SeriesHeading id={headingId} className="mb-4">
                {c.heading}
              </SeriesHeading>
            )}
            {c.intro && <p className="font-lato text-base text-white/70 leading-relaxed max-w-xl">{c.intro}</p>}
          </div>
        )}
        <ConcertList
          concerts={listed}
          failed={!!live?.concerts?.failed}
          // the block's label and button text in place of the concerts page's "2026–27 Season" and "Buy Tickets"
          content={[
            { id: 'concerts_card_eyebrow', value: c.cardLabel },
            { id: 'concerts_buy_button', value: c.buttonLabel }
          ]}
          empty={c.empty || EMPTY}
        />
      </>
    )

  // one card per concert, at its first performance
  const cards = listed.flatMap(({ event, instances }) => {
    const first = instances
      .filter((i) => i.isVisibleOnline)
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())[0]
    return first ? [{ concert: event, inst: first }] : []
  })
  const joined = packagesFollow(block, doc, live)

  return (
    <div className="px-4 760:px-6 990:px-12">
      <section
        aria-labelledby={c.heading ? headingId : undefined}
        aria-label={c.heading ? undefined : 'Concerts'}
        className={`relative z-10 max-w-5xl mx-auto pt-16 760:pt-20 990:pt-28 ${joined ? '' : 'pb-16 760:pb-20 990:pb-28'}`}
      >
        {c.heading && (
          <SeriesHeading id={headingId} className={c.intro ? 'mb-4' : undefined}>
            {c.heading}
          </SeriesHeading>
        )}
        {c.intro && <p className="font-lato text-base text-white/70 leading-relaxed max-w-xl mb-10 760:mb-12">{c.intro}</p>}
        {/* a blank button text keeps the usual "Buy Tickets" rather than a button with only its arrow */}
        <SeriesGrid cards={cards} button={c.buttonLabel || undefined} empty={c.empty || EMPTY} />
      </section>
    </div>
  )
}
