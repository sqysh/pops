'use client'

import { useState, type DragEvent } from 'react'
import { canMoveFooterLink, findFooterLink, moveFooterLink, removeFooterLink, setFooterTitle, updateFooterLink, type FooterPlace } from '@/lib/studio/menu-operations'
import { MENU_LIMITS, type FooterMenu } from '@/lib/studio/menus'
import { LinkBar, type DropMark } from './LinkBar'

interface Props {
  menu: FooterMenu
  onChange: (menu: FooterMenu) => void
  names: Readonly<Record<string, string>>
  hidden: Readonly<Record<string, string>>
  fresh: string | null
}

interface Target {
  to: FooterPlace
  /** The bar the line is drawn on, or the column's id when dropping into an empty column. */
  bar: string
  mark: Exclude<DropMark, null>
}

/** The footer's link columns side by side: rename a column, and drag links within it or across to another. */
export function FooterEditor({ menu, onChange, names, hidden, fresh }: Props) {
  const [open, setOpen] = useState<string | null>(fresh)
  const [dragging, setDragging] = useState<string | null>(null)
  const [target, setTarget] = useState<Target | null>(null)
  const [shownFresh, setShownFresh] = useState(fresh)
  if (fresh !== shownFresh) {
    setShownFresh(fresh)
    setOpen(fresh)
  }

  const move = (id: string, to: FooterPlace) => {
    const from = findFooterLink(menu, id)?.place
    const index = from && from.column === to.column && from.index < to.index ? to.index - 1 : to.index
    onChange(moveFooterLink(menu, id, { ...to, index }))
  }

  const aim = (e: DragEvent, next: Target) => {
    if (!dragging || !canMoveFooterLink(menu, dragging, next.to)) return
    e.preventDefault()
    if (next.bar !== target?.bar || next.mark !== target?.mark) setTarget(next)
  }

  const drop = (e: DragEvent) => {
    e.preventDefault()
    if (dragging && target) move(dragging, target.to)
    setDragging(null)
    setTarget(null)
  }

  return (
    <div className="grid gap-4 990:grid-cols-3">
      {menu.map((column, c) => (
        // min-w-0 lets a column narrow past a long address, which its bar then cuts short
        <section key={column.id} aria-label={column.title || `Column ${c + 1}`} className="grid min-w-0 content-start gap-3 rounded border border-neutral-300 bg-neutral-50 p-3">
          <label className="grid gap-1 text-xs font-medium text-neutral-700">
            Column heading
            <input
              value={column.title}
              maxLength={MENU_LIMITS.label}
              onChange={(e) => onChange(setFooterTitle(menu, column.id, e.target.value))}
              className="h-9 rounded border border-neutral-300 bg-white px-2.5 text-sm text-neutral-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            />
          </label>

          <ol
            className={`grid min-h-16 min-w-0 gap-2 rounded ${target?.bar === column.id ? 'bg-sky-50 ring-2 ring-sky-500/40' : ''}`}
            // an empty column, or the space under its last link, takes a link at its end
            onDragOver={(e) => e.target === e.currentTarget && aim(e, { to: { column: column.id, index: column.links.length }, bar: column.id, mark: 'into' })}
            onDrop={drop}
          >
            {column.links.map((link, i) => (
              <li key={link.id} className="min-w-0">
                <LinkBar
                  link={link}
                  pageName={names[link.href]}
                  hiddenWhy={hidden[link.href]}
                  open={open === link.id}
                  onToggle={() => setOpen(open === link.id ? null : link.id)}
                  onChange={(patch) => onChange(updateFooterLink(menu, link.id, patch))}
                  actions={[
                    { label: 'Move up', disabled: i === 0, onClick: () => move(link.id, { column: column.id, index: i - 1 }) },
                    { label: 'Move down', disabled: i === column.links.length - 1, onClick: () => move(link.id, { column: column.id, index: i + 2 }) },
                    ...menu
                      .filter((other) => other.id !== column.id)
                      .map((other) => ({
                        label: `To “${other.title || 'other column'}”`,
                        disabled: !canMoveFooterLink(menu, link.id, { column: other.id, index: other.links.length }),
                        onClick: () => move(link.id, { column: other.id, index: other.links.length })
                      })),
                    { label: 'Remove', danger: true, onClick: () => onChange(removeFooterLink(menu, link.id)) }
                  ]}
                  mark={target?.bar === link.id ? target.mark : null}
                  dragging={dragging === link.id}
                  fresh={fresh === link.id}
                  drag={{
                    onDragStart: (e) => {
                      e.dataTransfer.effectAllowed = 'move'
                      e.dataTransfer.setData('text/plain', link.id)
                      setDragging(link.id)
                    },
                    onDragEnd: () => {
                      setDragging(null)
                      setTarget(null)
                    },
                    onDragOver: (e) => {
                      if (dragging === link.id) return
                      const r = e.currentTarget.getBoundingClientRect()
                      const after = e.clientY > r.top + r.height / 2
                      aim(e, { to: { column: column.id, index: i + (after ? 1 : 0) }, bar: link.id, mark: after ? 'after' : 'before' })
                    },
                    onDrop: drop
                  }}
                />
              </li>
            ))}
            {column.links.length === 0 && <li className="pointer-events-none self-center text-center text-xs text-neutral-500">Drag links here</li>}
          </ol>
          <p className="text-[11px] text-neutral-500">
            {column.links.length} of {MENU_LIMITS.columnLinks} links
          </p>
        </section>
      ))}
    </div>
  )
}
