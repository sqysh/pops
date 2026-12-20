'use client'

import { useState } from 'react'
import { Eye, EyeOff, Globe, GripVertical, X } from 'lucide-react'
import { SITE_IDS } from '../protocol'
import type { Block } from '@/lib/studio/document'
import { BLOCKS } from '@/lib/studio/registry'
import { richPlainText, type RichText } from '@/lib/studio/rich-text'

const NAV_DRAG = 'application/x-studio-move'

/** What a block says, in a few words, so blocks of the same kind can be told apart. */
export function blockSummary(block: Block) {
  for (const key of ['heading', 'title', 'eyebrow', 'name', 'intro']) {
    const v = block.content[key]
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  // blocks without a heading (Contact, Two columns, Small print): their first words, in panel order
  const fields = BLOCKS[block.type]?.fields ?? []
  for (const f of fields) {
    const v = block.content[f.key]
    if ((f.kind === 'text' || f.kind === 'textarea') && typeof v === 'string' && v.trim()) return v.trim()
  }
  const rich = fields.find((f) => f.kind === 'rich' && Array.isArray(block.content[f.key]))
  return rich ? richPlainText(block.content[rich.key] as RichText).trim() : ''
}

/**
 * The page's blocks in order, like Elementor's Navigator: click to select,
 * drag to reorder (or Alt+↑/↓), and show or hide each one.
 */
export function Navigator({
  blocks,
  selected,
  onSelect,
  onSelectSite,
  onMove,
  onNudge,
  onToggleHidden,
  onClose
}: {
  blocks: Block[]
  selected: string | null
  onSelect: (id: string) => void
  /** The site header or footer, which are on every page. */
  onSelectSite: (part: 'header' | 'footer') => void
  onMove: (id: string, to: number) => void
  onNudge: (id: string, by: -1 | 1) => void
  onToggleHidden: (id: string) => void
  onClose: () => void
}) {
  const [dragging, setDragging] = useState<string | null>(null)
  const [dropAt, setDropAt] = useState<number | null>(null)

  const siteRow = (part: 'header' | 'footer') => {
    const on = selected === SITE_IDS[part]
    return (
      <button
        type="button"
        onClick={() => onSelectSite(part)}
        data-site-part={part}
        aria-current={on ? 'true' : undefined}
        className={`flex w-full items-center gap-1.5 py-1.5 pl-1.5 pr-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${on ? 'bg-sky-50' : 'hover:bg-neutral-50'}`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
        <span className="min-w-0">
          <span className={`block truncate text-xs font-semibold ${on ? 'text-sky-900' : 'text-neutral-800'}`}>Site {part}</span>
          <span className="block truncate text-[11px] text-neutral-500">On every page</span>
        </span>
      </button>
    )
  }

  return (
    <aside aria-label="Navigator" className="flex w-64 shrink-0 flex-col border-l border-neutral-300 bg-white">
      <div className="flex h-10 items-center justify-between border-b border-neutral-200 px-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-700">Navigator</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigator"
          className="grid h-7 w-7 place-items-center text-neutral-500 hover:bg-neutral-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {siteRow('header')}
        <ol
          onDragOver={(e) => dragging && e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            if (dragging && dropAt !== null) onMove(dragging, dropAt)
            setDragging(null)
            setDropAt(null)
          }}
        >
          {blocks.map((b, i) => (
            <li
              key={b.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(NAV_DRAG, b.id)
                e.dataTransfer.effectAllowed = 'move'
                setDragging(b.id)
              }}
              onDragOver={(e) => {
                if (!dragging) return
                e.preventDefault()
                const r = e.currentTarget.getBoundingClientRect()
                setDropAt(e.clientY < r.top + r.height / 2 ? i : i + 1)
              }}
              onDragEnd={() => {
                setDragging(null)
                setDropAt(null)
              }}
              className={`group relative flex items-center ${dragging === b.id ? 'opacity-40' : ''}`}
            >
              {dropAt === i && <span className="absolute inset-x-2 -top-px h-0.5 bg-sky-500" aria-hidden="true" />}
              {dropAt === blocks.length && i === blocks.length - 1 && (
                <span className="absolute inset-x-2 -bottom-px h-0.5 bg-sky-500" aria-hidden="true" />
              )}
              <button
                type="button"
                onClick={() => onSelect(b.id)}
                onKeyDown={(e) => {
                  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                    e.preventDefault()
                    onNudge(b.id, e.key === 'ArrowUp' ? -1 : 1)
                  }
                }}
                aria-current={selected === b.id ? 'true' : undefined}
                className={`flex min-w-0 flex-1 items-center gap-1.5 py-1.5 pl-1.5 pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${
                  selected === b.id ? 'bg-sky-50' : 'hover:bg-neutral-50'
                }`}
              >
                <GripVertical
                  className="h-3.5 w-3.5 shrink-0 cursor-grab text-neutral-300 group-hover:text-neutral-500"
                  aria-hidden="true"
                />
                <span className={`min-w-0 ${b.hidden ? 'opacity-50' : ''}`}>
                  <span
                    className={`block truncate text-xs font-semibold ${selected === b.id ? 'text-sky-900' : 'text-neutral-800'}`}
                  >
                    {BLOCKS[b.type]?.name ?? b.type}
                  </span>
                  {blockSummary(b) && <span className="block truncate text-[11px] text-neutral-500">{blockSummary(b)}</span>}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onToggleHidden(b.id)}
                aria-label={b.hidden ? `Show ${BLOCKS[b.type]?.name}` : `Hide ${BLOCKS[b.type]?.name}`}
                title={b.hidden ? 'Show to visitors' : 'Hide from visitors'}
                className={`mr-1 grid h-7 w-7 shrink-0 place-items-center hover:bg-neutral-100 ${b.hidden ? 'text-amber-700' : 'text-neutral-400 opacity-0 group-hover:opacity-100 focus-visible:opacity-100'}`}
              >
                {b.hidden ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </li>
          ))}
        </ol>
        {siteRow('footer')}
      </div>
      <p className="border-t border-neutral-200 px-3 py-2 text-[11px] leading-snug text-neutral-500">
        Drag to reorder, or select a block and press <kbd className="font-sans">Alt ↑</kbd> /{' '}
        <kbd className="font-sans">Alt ↓</kbd>.
      </p>
    </aside>
  )
}
