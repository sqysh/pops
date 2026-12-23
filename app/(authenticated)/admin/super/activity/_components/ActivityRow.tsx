'use client'

import { motion } from 'framer-motion'
import { StatusBadge } from '@/app/(authenticated)/admin/_components/StatusBadge'
import { formatDate, formatTime } from '@/lib/utils/date.utils'
import { whoOf, type ActivityEntry } from '../_lib/activity'

export const ACTIVITY_COL = 'grid-cols-[minmax(10rem,14rem)_7rem_minmax(16rem,1fr)_10rem]'

/** One thing someone did: who, what kind of user they are, what they did, and when; click to see the details. */
export function ActivityRow({
  entry,
  index,
  onClick
}: {
  entry: ActivityEntry
  index: number
  onClick: (entry: ActivityEntry) => void
}) {
  const who = whoOf(entry.actor.role)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15, delay: Math.min(index * 0.01, 0.15) }}
      role="button"
      tabIndex={0}
      onClick={() => onClick(entry)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick(entry)
        }
      }}
      aria-label={`Open: ${entry.actor.name} ${entry.summary}`}
      className={`grid ${ACTIVITY_COL} items-center gap-3 px-4 py-3 border-b border-neutral-200 cursor-pointer transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset`}
    >
      <div className="flex flex-col min-w-0">
        <span className="truncate font-medium text-neutral-900">{entry.actor.name}</span>
        {entry.actor.email && <span className="truncate text-xs text-neutral-500">{entry.actor.email}</span>}
      </div>

      <div>
        <StatusBadge tone={who.tone}>{who.label}</StatusBadge>
      </div>

      <span className="truncate text-neutral-700">{entry.summary}</span>

      <span className="truncate text-neutral-500 tabular-nums">
        {formatDate(entry.at)} {formatTime(entry.at)}
      </span>
    </motion.div>
  )
}
