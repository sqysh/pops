'use client'

import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import type { ChangeType, ChangelogEntry } from '@/lib/constants/changelog.constants'
import { StatusBadge } from '@/app/(authenticated)/admin/_components/StatusBadge'
import type { Tone } from '@/app/(authenticated)/admin/_components/tones'
import { formatDate } from '@/lib/utils/date.utils'

export const CHANGELOG_COL = 'grid-cols-[7rem_minmax(16rem,1fr)_minmax(10rem,14rem)_8rem]'

/** A release's date as the calendar day written (entries use 2026-12-10 or December 10, 2026); a bare 2026-12-10 would otherwise be read as UTC and show the day before. */
export function releaseDate(date: string) {
  const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  return ymd ? new Date(+ymd[1], +ymd[2] - 1, +ymd[3]) : new Date(date)
}

export const TYPE_CONFIG: Record<ChangeType, { label: string; tone: Tone }> = {
  new: { label: 'New', tone: 'emerald' },
  improved: { label: 'Improved', tone: 'sky' },
  fixed: { label: 'Fixed', tone: 'amber' },
  removed: { label: 'Removed', tone: 'red' }
}

/** One release: its version, summary, how many of each kind of change, and its date; click to see the changes. The latest starts open. */
export function ChangelogEntryRow({ entry, latest }: { entry: ChangelogEntry; latest: boolean }) {
  const [open, setOpen] = useState(latest)
  const id = `release-${entry.version}`
  const counts = (Object.keys(TYPE_CONFIG) as ChangeType[])
    .map((type) => [type, entry.changes.filter((c) => c.type === type).length] as const)
    .filter(([, n]) => n > 0)

  return (
    <div className="border-b border-neutral-200 last:border-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        className={`group grid w-full ${CHANGELOG_COL} items-start gap-3 px-4 py-2.5 text-left hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blaze`}
      >
        <span className="flex items-center gap-1.5 font-mono text-xs leading-5 text-neutral-900">
          <ChevronRight className={`h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform ${open ? 'rotate-90' : ''}`} aria-hidden="true" />
          v{entry.version}
        </span>
        <span className="min-w-0">
          <span className="font-semibold text-neutral-900 group-hover:text-blaze-text">{entry.summary}</span>
          {latest && <span className="ml-2 text-xs font-medium text-blaze-text">Latest</span>}
        </span>
        <span className="flex flex-wrap gap-1">
          {counts.map(([type, n]) => (
            <StatusBadge key={type} tone={TYPE_CONFIG[type].tone}>
              {n} {TYPE_CONFIG[type].label.toLowerCase()}
            </StatusBadge>
          ))}
        </span>
        <span className="text-xs leading-5 text-neutral-600 tabular-nums">{formatDate(releaseDate(entry.date))}</span>
      </button>

      {open && (
        // the table scrolls sideways on narrow screens; the changes stay in view and wrap
        <ul id={id} className="sticky left-0 grid max-w-[calc(100vw-1rem)] gap-2 border-t border-neutral-100 bg-neutral-50 px-4 py-3 990:max-w-none 990:pl-12">
          {entry.changes.map((change, i) => (
            <li key={i} className="flex items-start gap-3">
              <StatusBadge tone={TYPE_CONFIG[change.type].tone}>{TYPE_CONFIG[change.type].label}</StatusBadge>
              <span className="leading-relaxed text-neutral-700">{change.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
