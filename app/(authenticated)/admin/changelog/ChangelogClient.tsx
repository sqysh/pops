'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { LinkBody } from '@/components/common/LinkBody'
import { CHANGELOG, type ChangeType } from '@/app/lib/constants/changelog.constants'
import { ChangelogEntryRow, TYPE_CONFIG } from './_components/ChangelogEntryRow'

// ─── ChangelogClient ──────────────────────────────────────────────────────────

export function ChangelogClient() {
  return (
    <div className="flex flex-col h-screen bg-bg-dark overflow-hidden">
      {/* Header */}
      <div className="bg-black shrink-0 border-b border-border-dark">
        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="text-[10px] font-mono uppercase tracking-widest text-muted-dark hover:text-primary-dark transition-colors"
            >
              <LinkBody icon={null} iconAfter spinnerClass="w-3 h-3 ml-2" label="← Dashboard" />
            </Link>
            <div className="w-px h-3 bg-border-dark" aria-hidden="true" />
            <span className="text-[10px] font-mono text-muted-dark uppercase tracking-widest">[ CHANGELOG ]</span>
            <div className="w-px h-3 bg-border-dark" aria-hidden="true" />
            <span className="text-[10px] font-mono text-muted-dark">{CHANGELOG.length} releases</span>
          </div>
        </div>

        {/* Marquee */}
        <div className="border-t border-border-dark/40 bg-white/2 overflow-hidden py-1">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            className="flex whitespace-nowrap"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className="text-[10px] font-mono text-muted-dark pr-12">
                <span className="text-primary-dark">▸</span> Latest version is always at the top
                <span className="text-muted-dark/30 mx-3">·</span>
                Click any release to expand the full list of changes
                <span className="text-muted-dark/30 mx-3">·</span>
                Contact Sqysh with any questions
                <span className="text-muted-dark/30 mx-3">·</span>
              </span>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Legend */}
      <div className="shrink-0 flex items-center gap-3 px-4 py-2 border-b border-border-dark bg-surface-dark">
        <span className="text-[9px] font-mono uppercase tracking-widest text-muted-dark shrink-0">Key</span>
        {(Object.entries(TYPE_CONFIG) as [ChangeType, (typeof TYPE_CONFIG)[ChangeType]][]).map(([type, { label, color }]) => (
          <span key={type} className={`text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 border ${color}`}>
            {label}
          </span>
        ))}
      </div>

      {/* Entries */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-3">
          {CHANGELOG.map((entry, i) => (
            <ChangelogEntryRow key={entry.version} entry={entry} index={i} />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 flex items-center justify-between px-4 py-2 border-t border-border-dark bg-surface-dark">
        <Link
          href="/admin/dashboard"
          className="text-[10px] font-mono uppercase tracking-widest text-muted-dark hover:text-primary-dark transition-colors"
        >
          <LinkBody icon={null} iconAfter spinnerClass="w-3 h-3 ml-2" label="← Dashboard" />
        </Link>
        <span className="text-[10px] font-mono uppercase tracking-widest text-muted-dark">Built by Sqysh · sqysh.io</span>
      </div>
    </div>
  )
}
