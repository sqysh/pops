import { formatDay } from './shared'
import type { buildRows } from './rows'

type Board = ReturnType<typeof buildRows>

/** How many concerts are on the website, how many performances are ahead, and the next one on sale. */
export function BoardSummary({
  rows,
  publicConcerts,
  upcomingCount,
  nextUp
}: Pick<Board, 'rows' | 'publicConcerts' | 'upcomingCount' | 'nextUp'>) {
  return (
    <dl className="flex flex-wrap items-center gap-x-8 gap-y-1 px-4 py-3 border-b border-neutral-200">
      <div className="flex items-baseline gap-2">
        <dt className="text-neutral-500">On the website</dt>
        <dd className="font-semibold text-neutral-900 tabular-nums">
          {publicConcerts} of {rows.length}
        </dd>
      </div>
      <div className="flex items-baseline gap-2">
        <dt className="text-neutral-500">Upcoming performances</dt>
        <dd className="font-semibold text-neutral-900 tabular-nums">{upcomingCount}</dd>
      </div>
      {nextUp && (
        <div className="flex items-baseline gap-2">
          <dt className="text-neutral-500">Next on sale</dt>
          <dd className="font-semibold text-neutral-900">
            {nextUp.row.concert.name}, {formatDay(nextUp.inst.startsAt)}
          </dd>
        </div>
      )}
    </dl>
  )
}
