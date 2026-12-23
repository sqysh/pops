'use client'

import { motion } from 'framer-motion'
import type { Log } from '@prisma/client'
import { StatusBadge } from '@/app/(authenticated)/admin/_components/StatusBadge'
import type { Tone } from '@/app/(authenticated)/admin/_components/tones'
import { formatDate, formatTime } from '@/lib/utils/date.utils'

export const LOG_COL = 'grid-cols-[6rem_minmax(16rem,1fr)_10rem]'

export const LEVELS: Record<string, { label: string; tone: Tone }> = {
  error: { label: 'Error', tone: 'red' },
  warn: { label: 'Warning', tone: 'amber' },
  info: { label: 'Info', tone: 'sky' }
}

export const levelOf = (level: string) => LEVELS[level] ?? { label: level, tone: 'neutral' as Tone }

/** One log entry: its level, message and when it was written; click to see its details. */
export function LogRow({ log, index, onClick }: { log: Log; index: number; onClick: (log: Log) => void }) {
  const { label, tone } = levelOf(log.level)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15, delay: Math.min(index * 0.01, 0.15) }}
      role="button"
      tabIndex={0}
      onClick={() => onClick(log)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick(log)
        }
      }}
      aria-label={`Open ${label.toLowerCase()} log: ${log.message}`}
      className={`grid ${LOG_COL} items-center gap-3 px-4 py-3 border-b border-neutral-200 cursor-pointer transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset`}
    >
      <div>
        <StatusBadge tone={tone}>{label}</StatusBadge>
      </div>

      <span className="truncate text-neutral-900">{log.message}</span>

      <span className="truncate text-neutral-500 tabular-nums">
        {formatDate(log.createdAt)} {formatTime(log.createdAt)}
      </span>
    </motion.div>
  )
}
