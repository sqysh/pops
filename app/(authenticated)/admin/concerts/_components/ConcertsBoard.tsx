'use client'

import { useSyncExternalStore } from 'react'
import { CueBoxEvent, CueBoxEventInstance } from '@/app/types/cuebox.types'
import { ApiReference } from './board/ApiReference'
import { BoardHeadline } from './board/BoardHeadline'
import { BoardSummary } from './board/BoardSummary'
import { ConcertSection } from './board/ConcertSection'
import { buildRows } from './board/rows'
import { ROW } from './board/shared'

/**
 * The clock is an external system, so read it through useSyncExternalStore
 * rather than during render or from an effect. The server snapshot is null,
 * meaning nothing is treated as past, which is what the server can honestly
 * say; the client fills in a real time at hydration. The value is cached so
 * the snapshot stays stable across renders, and it does not tick: a dashboard
 * left open should not silently reclassify rows while someone is reading it.
 */
const subscribeToNothing = () => () => {}
let clientNow: number | null = null
const readClientNow = () => (clientNow ??= Date.now())
const readServerNow = () => null

export function ConcertsBoard({ concerts, instances }: { concerts: CueBoxEvent[]; instances: CueBoxEventInstance[] }) {
  const now = useSyncExternalStore(subscribeToNothing, readClientNow, readServerNow)
  const { rows, problems, publicConcerts, draftConcerts, upcomingCount, nextUp } = buildRows(concerts, instances, now)

  return (
    <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden text-sm">
      <BoardHeadline problems={problems} publicConcerts={publicConcerts} draftConcerts={draftConcerts} />
      <BoardSummary rows={rows} publicConcerts={publicConcerts} upcomingCount={upcomingCount} nextUp={nextUp} />

      {/* Column headings */}
      <div
        className={`${ROW} py-2 sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-neutral-200 text-xs font-medium uppercase tracking-wide text-neutral-500`}
      >
        <span>Date</span>
        <span>Time</span>
        <span>Venue</span>
        <span>Tickets</span>
        <span>Patrons can see it</span>
        <span className="sr-only">Link</span>
      </div>

      {/* Concerts */}
      {rows.length === 0 ? (
        <p className="px-4 py-12 text-center text-neutral-500">Waiting on CueBox credentials and 26–27 season data</p>
      ) : (
        rows.map((row) => <ConcertSection key={row.concert.id} row={row} />)
      )}

      <ApiReference />
    </div>
  )
}
