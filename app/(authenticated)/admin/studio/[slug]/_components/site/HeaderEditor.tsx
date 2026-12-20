'use client'

import { useState, type DragEvent } from 'react'
import { addHeaderDropdown, canMoveHeaderLink, findHeaderLink, moveHeaderLink, removeHeaderLink, updateHeaderLink, type HeaderPlace } from '@/lib/studio/menu-operations'
import type { HeaderMenu } from '@/lib/studio/menus'
import { LinkBar, type BarAction, type DropMark } from './LinkBar'

interface Props {
  menu: HeaderMenu
  onChange: (menu: HeaderMenu) => void
  names: Readonly<Record<string, string>>
  hidden: Readonly<Record<string, string>>
  /** The link just added, shown open so it can be named. */
  fresh: string | null
}

/** Where a drop would land: a place in the menu, drawn on one bar. */
interface Target {
  to: HeaderPlace
  bar: string
  mark: Exclude<DropMark, null>
}

/**
 * The header menu as WordPress-style bars: the top row, with each dropdown's
 * links under it. Drag a bar above or below another to move it, or onto a
 * top-row link to put it in that link's dropdown. The buttons in an open bar
 * do the same without a mouse.
 */
export function HeaderEditor({ menu, onChange, names, hidden, fresh }: Props) {
  const [open, setOpen] = useState<string | null>(fresh)
  const [dragging, setDragging] = useState<string | null>(null)
  const [target, setTarget] = useState<Target | null>(null)
  const [shownFresh, setShownFresh] = useState(fresh)
  if (fresh !== shownFresh) {
    setShownFresh(fresh)
    setOpen(fresh)
  }

  /** Moves a link to a place counted in the menu as it is now, before the link leaves its old place. */
  const move = (id: string, to: HeaderPlace) => {
    const from = findHeaderLink(menu, id)?.place
    const index = from && from.parent === to.parent && from.index < to.index ? to.index - 1 : to.index
    onChange(moveHeaderLink(menu, id, { ...to, index }))
  }

  const over = (e: DragEvent<HTMLElement>, bar: string, place: HeaderPlace, topRow: boolean) => {
    if (!dragging || dragging === bar) return
    const r = e.currentTarget.getBoundingClientRect()
    const y = (e.clientY - r.top) / r.height
    // on the top row, the middle of a bar puts the link into that bar's dropdown
    const into: Target = { to: { parent: bar, index: menu.find((i) => i.id === bar)?.children.length ?? 0 }, bar, mark: 'into' }
    const next: Target =
      topRow && y > 0.3 && y < 0.7 && canMoveHeaderLink(menu, dragging, into.to)
        ? into
        : y < 0.5
          ? { to: place, bar, mark: 'before' }
          : { to: { ...place, index: place.index + 1 }, bar, mark: 'after' }
    if (next.mark !== 'into' && !canMoveHeaderLink(menu, dragging, next.to)) return
    e.preventDefault()
    if (next.bar !== target?.bar || next.mark !== target?.mark) setTarget(next)
  }

  const drop = (e: DragEvent) => {
    e.preventDefault()
    if (dragging && target) move(dragging, target.to)
    setDragging(null)
    setTarget(null)
  }

  const bar = (id: string, place: HeaderPlace, topRow: boolean, actions: BarAction[]) => {
    const found = findHeaderLink(menu, id)!
    const children = 'children' in found.link ? found.link.children : []
    // a top-row item with links under it, or with no address yet (a new or emptied dropdown)
    const dropdown = topRow && (children.length > 0 || !found.link.href)
    return (
      <LinkBar
        link={found.link}
        dropdown={dropdown ? { count: children.length } : undefined}
        pageName={names[found.link.href]}
        hiddenWhy={dropdown ? undefined : hidden[found.link.href]}
        open={open === id}
        onToggle={() => setOpen(open === id ? null : id)}
        onChange={(patch) => onChange(updateHeaderLink(menu, id, patch))}
        actions={actions}
        mark={target?.bar === id ? target.mark : null}
        dragging={dragging === id}
        fresh={fresh === id}
        drag={{
          onDragStart: (e) => {
            e.dataTransfer.effectAllowed = 'move'
            e.dataTransfer.setData('text/plain', id)
            setDragging(id)
          },
          onDragEnd: () => {
            setDragging(null)
            setTarget(null)
          },
          onDragOver: (e) => over(e, id, place, topRow),
          onDrop: drop
        }}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      <ol className="grid grid-cols-1 gap-2">
        {menu.map((item, i) => {
          const previous = menu[i - 1]
          const intoAbove = previous && !item.children.length ? { parent: previous.id, index: previous.children.length } : null
          const actions: BarAction[] = [
            { label: 'Move up', disabled: i === 0, onClick: () => move(item.id, { parent: null, index: i - 1 }) },
            { label: 'Move down', disabled: i === menu.length - 1, onClick: () => move(item.id, { parent: null, index: i + 2 }) },
            {
              label: 'Into the dropdown above',
              disabled: !intoAbove || !canMoveHeaderLink(menu, item.id, intoAbove),
              onClick: () => intoAbove && move(item.id, intoAbove)
            },
            {
              label: item.children.length ? `Remove it and its ${item.children.length} links` : 'Remove',
              danger: true,
              onClick: () => onChange(removeHeaderLink(menu, item.id))
            }
          ]
          return (
            <li key={item.id}>
              {bar(item.id, { parent: null, index: i }, true, actions)}
              {item.children.length > 0 && (
                <ol className="ml-8 mt-2 grid grid-cols-1 gap-2 border-l-2 border-neutral-200 pl-3">
                  {item.children.map((child, j) => (
                    <li key={child.id}>
                      {bar(child.id, { parent: item.id, index: j }, false, [
                        { label: 'Move up', disabled: j === 0, onClick: () => move(child.id, { parent: item.id, index: j - 1 }) },
                        { label: 'Move down', disabled: j === item.children.length - 1, onClick: () => move(child.id, { parent: item.id, index: j + 2 }) },
                        { label: 'Out of the dropdown', onClick: () => move(child.id, { parent: null, index: i + 1 }) },
                        { label: 'Remove', danger: true, onClick: () => onChange(removeHeaderLink(menu, child.id)) }
                      ])}
                    </li>
                  ))}
                </ol>
              )}
            </li>
          )
        })}
      </ol>
      <button
        type="button"
        onClick={() => {
          const next = addHeaderDropdown(menu, 'New dropdown')
          onChange(next)
          setOpen(next.at(-1)!.id)
        }}
        className="justify-self-start text-sm font-medium text-sky-700 hover:underline"
      >
        + Add a dropdown
      </button>
    </div>
  )
}
