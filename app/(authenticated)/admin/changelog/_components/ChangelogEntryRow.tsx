'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import type { ChangeType, ChangelogEntry } from '@/app/lib/constants/changelog.constants'

// ─── Constants ────────────────────────────────────────────────────────────────

export const TYPE_CONFIG: Record<ChangeType, { label: string; color: string }> = {
  new: { label: 'New', color: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5' },
  improved: { label: 'Improved', color: 'text-sky-400 border-sky-400/30 bg-sky-400/5' },
  fixed: { label: 'Fixed', color: 'text-amber-400 border-amber-400/30 bg-amber-400/5' },
  removed: { label: 'Removed', color: 'text-red-400 border-red-400/30 bg-red-400/5' }
}

// ─── Entry ────────────────────────────────────────────────────────────────────

export function ChangelogEntryRow({ entry, index }: { entry: ChangelogEntry; index: number }) {
  const [open, setOpen] = useState(index === 0)

  const counts = entry.changes.reduce<Record<ChangeType, number>>(
    (acc, c) => {
      acc[c.type] = (acc[c.type] ?? 0) + 1
      return acc
    },
    { new: 0, improved: 0, fixed: 0, removed: 0 }
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="border border-border-dark bg-surface-dark"
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-black/30 transition-colors text-left group"
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Version */}
          <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 border border-primary-dark/40 text-primary-dark bg-primary-dark/5 shrink-0">
            v{entry.version}
          </span>

          {/* Summary */}
          <span className="text-[11px] font-mono text-text-dark truncate">{entry.summary}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-4">
          {/* Date */}
          <span className="text-[10px] font-mono text-muted-dark tabular-nums hidden 480:block">{entry.date}</span>

          {/* Count pills */}
          <div className="hidden 760:flex items-center gap-1.5">
            {(Object.entries(counts) as [ChangeType, number][])
              .filter(([, count]) => count > 0)
              .map(([type, count]) => (
                <span
                  key={type}
                  className={`text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 border ${TYPE_CONFIG[type].color}`}
                >
                  {count} {TYPE_CONFIG[type].label}
                </span>
              ))}
          </div>

          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="w-3.5 h-3.5 text-muted-dark group-hover:text-muted-dark transition-colors" />
          </motion.div>
        </div>
      </button>

      {/* Changes */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-border-dark divide-y divide-border-dark/40">
              {/* Date on mobile */}
              <div className="px-4 py-2 480:hidden">
                <span className="text-[10px] font-mono text-muted-dark">{entry.date}</span>
              </div>
              {entry.changes.map((change, i) => (
                <div key={i} className="flex items-start gap-3 px-4 py-2.5">
                  <span
                    className={`text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 border shrink-0 mt-0.5 ${TYPE_CONFIG[change.type].color}`}
                  >
                    {TYPE_CONFIG[change.type].label}
                  </span>
                  <span className="text-[11px] font-mono text-muted-dark leading-relaxed">{change.text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
