'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import { BLOCKS, BLOCK_GROUPS, type ThemeKey } from '@/lib/studio/registry'
import { canDraw } from '@/components/studio/blocks'
import { DRAG_TYPE } from '../protocol'
import { INPUT } from '../fields/ui'

/**
 * The blocks Robyn can add, like Elementor's widget panel: drag one onto the
 * page, or click it to add it after the selected block. Only blocks designed
 * for the page's theme are offered (Donate's style or Bubbles Bash's).
 */
export function BlockLibrary({
  theme,
  onAdd,
  onDragStart,
  onDragEnd
}: {
  /** The page's theme: only blocks designed for it are offered. */
  theme: ThemeKey
  onAdd: (type: string) => void
  onDragStart: () => void
  onDragEnd: () => void
}) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const groups = BLOCK_GROUPS.map((g) => ({
    name: g.name,
    types: g.types.filter((t) => canDraw(t, theme) && (!q || `${BLOCKS[t].name} ${BLOCKS[t].blurb}`.toLowerCase().includes(q)))
  })).filter((g) => g.types.length)

  return (
    <div className="grid grid-cols-1 gap-4 p-4">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
          aria-hidden="true"
        />
        <label htmlFor="studio-block-search" className="sr-only">
          Search blocks
        </label>
        <input
          id="studio-block-search"
          className={`${INPUT} pl-8`}
          placeholder="Search blocks…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p className="text-xs leading-snug text-neutral-500">
        Drag a block onto the page, or click one to add it below the selected block.
      </p>

      {groups.map((g) => (
        <section key={g.name} className="grid grid-cols-1 gap-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">{g.name}</h3>
          <div className="grid grid-cols-2 gap-2">
            {g.types.map((type) => (
              <button
                key={type}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(DRAG_TYPE, type)
                  e.dataTransfer.effectAllowed = 'copy'
                  onDragStart()
                }}
                onDragEnd={onDragEnd}
                onClick={() => onAdd(type)}
                title={BLOCKS[type].blurb}
                className="relative grid grid-cols-1 min-h-20 cursor-grab content-center gap-1 border border-neutral-200 bg-white px-2 py-3 text-center hover:border-sky-400 hover:shadow-sm active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                {BLOCKS[type].badge && (
                  <span className="absolute -right-1.5 -top-1.5 rounded-full bg-blaze px-1.5 py-px text-[9px] font-bold uppercase tracking-wider text-white shadow">
                    {BLOCKS[type].badge}
                  </span>
                )}
                <span className="text-xs font-semibold text-neutral-900">{BLOCKS[type].name}</span>
                <span className="line-clamp-2 text-[11px] leading-snug text-neutral-500">{BLOCKS[type].blurb}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {!groups.length && <p className="text-sm text-neutral-500">No blocks match “{query}”.</p>}
      <p className="border-t border-neutral-200 pt-3 text-xs leading-snug text-neutral-500">
        More blocks (quotes, questions and answers, schedules and dividers) are added here as the site learns to draw them.
      </p>
    </div>
  )
}
