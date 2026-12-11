'use client'

import { Panel } from './Panel'

/** How many concerts are live and how many performances are ahead. */
export function SeasonPanel({
  liveConcerts,
  concertCount,
  upcomingCount
}: {
  liveConcerts: number
  concertCount: number
  upcomingCount: number
}) {
  return (
    <Panel title="This season" href="/admin/concerts" linkLabel="All concerts">
      <dl className="grid grid-cols-2 divide-x divide-neutral-200">
        {[
          { label: 'Concerts live', value: `${liveConcerts} / ${concertCount}` },
          { label: 'Performances ahead', value: upcomingCount }
        ].map(({ label, value }) => (
          <div key={label} className="px-3 py-3">
            <dd className="text-2xl font-bold tabular-nums text-neutral-900">{value}</dd>
            <dt className="text-neutral-600 mt-0.5">{label}</dt>
          </div>
        ))}
      </dl>
    </Panel>
  )
}
