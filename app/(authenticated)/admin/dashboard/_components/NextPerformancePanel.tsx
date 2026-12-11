'use client'

import { Calendar, ExternalLink, MapPin } from 'lucide-react'
import { formatDateLong, formatTime } from '@/app/lib/utils/date.utils'
import { nextBookable } from '../_lib/concert-health'
import { Panel } from './Panel'

/** The next performance on sale, and how far away it is. */
export function NextPerformancePanel({ next, daysAway }: { next: ReturnType<typeof nextBookable>; daysAway: number | null }) {
  return (
    <Panel title="Next performance" href="/admin/concerts" linkLabel="All concerts">
      {next ? (
        <div className="flex flex-col gap-2 px-3 py-3">
          <p className="text-base font-semibold text-neutral-900">{next.view.concert.name}</p>
          <div className="flex items-center gap-2 text-neutral-700">
            <Calendar className="w-4 h-4 shrink-0 text-neutral-400" aria-hidden="true" />
            {formatDateLong(next.inst.startsAt)} at {formatTime(next.inst.startsAt)}
            {daysAway !== null && (
              <span className="text-neutral-500">
                · {daysAway === 0 ? 'today' : daysAway === 1 ? 'tomorrow' : `in ${daysAway} days`}
              </span>
            )}
          </div>
          {next.inst.venue?.name && (
            <div className="flex items-center gap-2 text-neutral-700">
              <MapPin className="w-4 h-4 shrink-0 text-neutral-400" aria-hidden="true" />
              {next.inst.venue.name}
            </div>
          )}
          {next.inst.publicTicketsUrl && (
            <a
              href={next.inst.publicTicketsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 w-fit text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
            >
              See what patrons see
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      ) : (
        <p className="px-3 py-3 text-neutral-600">No upcoming performance is on sale.</p>
      )}
    </Panel>
  )
}
