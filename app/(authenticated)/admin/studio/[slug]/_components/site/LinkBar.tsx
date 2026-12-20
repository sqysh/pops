'use client'

import type { DragEvent } from 'react'
import { ChevronDown, ExternalLink, EyeOff, GripVertical } from 'lucide-react'
import { isExternalHref, type MenuLink } from '@/lib/studio/menus'
import type { LinkPatch } from '@/lib/studio/menu-operations'

export const PAGES_LIST = 'studio-menu-pages'

export type DropMark = 'before' | 'after' | 'into' | null

export interface BarAction {
  label: string
  onClick: () => void
  disabled?: boolean
  danger?: boolean
}

interface Props {
  link: MenuLink
  /** A header item with links under it: it opens a dropdown and has no address of its own. */
  dropdown?: { count: number }
  /** The page's own name, which a link left unnamed shows. */
  pageName?: string
  /** Why visitors don't see this link now, if they don't. */
  hiddenWhy?: string
  open: boolean
  onToggle: () => void
  onChange: (patch: LinkPatch) => void
  actions: BarAction[]
  mark: DropMark
  dragging: boolean
  fresh?: boolean
  drag: {
    onDragStart: (e: DragEvent) => void
    onDragEnd: () => void
    onDragOver: (e: DragEvent<HTMLElement>) => void
    onDrop: (e: DragEvent) => void
  }
}

const INPUT = 'h-9 w-full rounded border border-neutral-300 bg-white px-2.5 text-sm text-neutral-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30'

/** One link in the menu, like a WordPress menu item: drag it by the bar, click to rename it, change its address or remove it. */
export function LinkBar({ link, dropdown, pageName, hiddenWhy, open, onToggle, onChange, actions, mark, dragging, fresh, drag }: Props) {
  const name = link.label.trim() || pageName || ''
  const id = `menu-link-${link.id}`

  return (
    <div className="relative" onDragOver={drag.onDragOver} onDrop={drag.onDrop}>
      {mark === 'before' && <span className="absolute inset-x-0 -top-1 h-0.5 rounded bg-sky-500" aria-hidden="true" />}
      {mark === 'after' && <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded bg-sky-500" aria-hidden="true" />}
      <div
        className={`rounded border bg-white transition-shadow ${mark === 'into' ? 'border-sky-500 ring-2 ring-sky-500/40' : fresh ? 'border-emerald-400' : 'border-neutral-300'} ${
          dragging ? 'opacity-40' : ''
        }`}
      >
        {/* the whole row drags; the fields under it don't, so their text can still be selected */}
        <div draggable onDragStart={drag.onDragStart} onDragEnd={drag.onDragEnd} className="flex cursor-grab items-center gap-2 pl-1.5 pr-2 active:cursor-grabbing">
          <span title="Drag to move" className="grid h-10 w-6 shrink-0 place-items-center text-neutral-400 hover:text-neutral-700">
            <GripVertical className="h-4 w-4" aria-hidden="true" />
          </span>
          <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left">
            <span className="min-w-0 flex-1">
              <span className={`block truncate font-medium ${link.gold ? 'text-amber-700' : 'text-neutral-900'} ${link.label.trim() ? '' : 'italic'}`}>
                {name || 'Unnamed link'}
              </span>
              <span className="block truncate text-xs text-neutral-500">
                {dropdown ? `Dropdown · ${dropdown.count} link${dropdown.count === 1 ? '' : 's'}` : link.href || 'No address yet'}
              </span>
            </span>
            {hiddenWhy && (
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800" title={hiddenWhy}>
                <EyeOff className="h-3 w-3" aria-hidden="true" /> Hidden
              </span>
            )}
            {!dropdown && isExternalHref(link.href) && <ExternalLink className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-label="Opens in a new tab" />}
            <ChevronDown className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>

        {open && (
          <div id={id} className="grid gap-3 border-t border-neutral-200 px-3 py-3">
            {hiddenWhy && <p className="text-xs text-amber-800">{hiddenWhy}. It shows by itself once the page is live.</p>}
            <label className="grid gap-1 text-xs font-medium text-neutral-700">
              Name
              <input
                className={INPUT}
                value={link.label}
                maxLength={40}
                placeholder={pageName ? `${pageName} (the page’s own name)` : 'Name in the menu'}
                onChange={(e) => onChange({ label: e.target.value })}
              />
            </label>
            {dropdown ? (
              <p className="text-xs text-neutral-600">It opens a dropdown, so it has no address of its own. Drag links in or out of it.</p>
            ) : (
              <label className="grid gap-1 text-xs font-medium text-neutral-700">
                Address
                <input
                  className={INPUT}
                  value={link.href}
                  list={PAGES_LIST}
                  placeholder="/donate or https://…"
                  onChange={(e) => onChange({ href: e.target.value })}
                />
              </label>
            )}
            <label className="flex items-center gap-2 text-sm text-neutral-800">
              <input type="checkbox" checked={link.gold} onChange={(e) => onChange({ gold: e.target.checked })} className="h-4 w-4 accent-amber-600" />
              Show in gold, as Bubbles Bash is
            </label>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {actions.map((a) => (
                <button
                  key={a.label}
                  type="button"
                  disabled={a.disabled}
                  onClick={a.onClick}
                  className={`font-medium hover:underline disabled:opacity-40 disabled:hover:no-underline ${a.danger ? 'text-red-700' : 'text-sky-700'}`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
