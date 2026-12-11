import { ExternalLink, AlertTriangle } from 'lucide-react'
import { CUEBOX_ORG_ID } from '@/app/lib/constants/cueBox.constants'
import { CELL_PAD, Dot, ROW, STATUS_DOT, STATUS_LABEL, formatDay, formatTime } from './shared'
import type { ConcertRow } from './rows'

/** One concert: its name and visibility, anything wrong with it, and a row per performance. */
export function ConcertSection({ row: { concert, showtimes, upcoming, problems } }: { row: ConcertRow }) {
  return (
    <section aria-label={concert.name} className="border-b border-neutral-200 last:border-0">
      {/* Concert */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 bg-neutral-50/70">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
          <h3 className="text-base font-semibold text-neutral-900 truncate">{concert.name}</h3>
          {!concert.isVisibleOnline && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 ring-1 ring-amber-200 rounded-full px-2 py-0.5">
              <Dot className="bg-amber-500" />
              Hidden from website
            </span>
          )}
          <span className="text-neutral-500">
            {showtimes.length} performance{showtimes.length === 1 ? '' : 's'}
            {upcoming.length !== showtimes.length && `, ${upcoming.length} upcoming`}
          </span>
        </div>

        <a
          href={`https://app.getcuebox.com/a/${CUEBOX_ORG_ID}/shows/${concert.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 font-medium text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
        >
          Edit in CueBox
        </a>
      </div>

      {/* Problems */}
      {problems.map((problem) => (
        <p key={problem} className="flex items-center gap-2 px-4 py-2 bg-red-50 border-t border-red-100 text-red-800">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          {problem}
        </p>
      ))}

      {/* Performances */}
      {showtimes.map((inst) => (
        <div
          key={inst.id}
          className={`${ROW} ${CELL_PAD} border-t border-neutral-100 hover:bg-neutral-50 transition-colors ${
            inst.past ? 'text-neutral-400' : 'text-neutral-900'
          }`}
        >
          <span className={inst.status === 'CANCELED' ? 'line-through' : ''}>
            {formatDay(inst.startsAt)}
            {inst.past && <span className="text-neutral-400"> · past</span>}
          </span>

          <span className="tabular-nums">{formatTime(inst.startsAt)}</span>

          <span className="truncate text-neutral-600">{inst.venue?.name ?? '—'}</span>

          <span className="flex items-center gap-2">
            <Dot className={STATUS_DOT[inst.status] ?? 'bg-neutral-300'} />
            <span className={inst.status === 'CANCELED' ? 'text-red-700' : ''}>{STATUS_LABEL[inst.status] ?? inst.status}</span>
          </span>

          <span className="flex items-center gap-2 min-w-0">
            <Dot className={inst.onSite ? 'bg-emerald-500' : 'bg-amber-500'} />
            <span className={`truncate ${inst.onSite ? '' : 'text-amber-700'}`}>
              {inst.onSite ? 'Yes' : concert.isVisibleOnline ? 'No, this date is hidden' : 'No, concert is hidden'}
            </span>
          </span>

          <span className="flex justify-end">
            {inst.publicTicketsUrl && (
              <a
                href={inst.publicTicketsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ticket page for ${concert.name} on ${formatDay(inst.startsAt)}`}
                title="Open ticket page"
                className="inline-flex p-1.5 -m-1.5 rounded text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </span>
        </div>
      ))}
    </section>
  )
}
