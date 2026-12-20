'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { UI_ATTR, blockEl, blockEls, rectOf, sameRect, type Rect } from './canvasDom'

/** Outlines, the block handle, hidden-block labels and the drop line, kept in step with the page as it scrolls and resizes. */
export function CanvasOverlay(props: {
  hover: string | null
  selected: string | null
  drop: number | null
  count: number
  handle: ReactNode
  handleFor: string | null
  hidden: string[]
}) {
  const { hover, selected, drop, count, handle, handleFor, hidden } = props
  const [rects, setRects] = useState<{
    hover: Rect | null
    selected: Rect | null
    handle: Rect | null
    drop: number | null
    hidden: { id: string; rect: Rect | null }[]
  }>({
    hover: null,
    selected: null,
    handle: null,
    drop: null,
    hidden: []
  })
  const latest = useRef(rects)

  useEffect(() => {
    let frame = 0
    const tick = () => {
      const els = blockEls()
      const next = {
        hover: rectOf(blockEl(hover)),
        selected: rectOf(blockEl(selected)),
        handle: rectOf(blockEl(handleFor)),
        drop:
          drop === null
            ? null
            : drop < els.length
              ? els[drop].getBoundingClientRect().top
              : (els.at(-1)?.getBoundingClientRect().bottom ?? 0),
        hidden: hidden.map((id) => ({ id, rect: rectOf(blockEl(id)) }))
      }
      const prev = latest.current
      const changed =
        !sameRect(prev.hover, next.hover) ||
        !sameRect(prev.selected, next.selected) ||
        !sameRect(prev.handle, next.handle) ||
        prev.drop !== next.drop ||
        prev.hidden.length !== next.hidden.length ||
        prev.hidden.some((h, i) => h.id !== next.hidden[i].id || !sameRect(h.rect, next.hidden[i].rect))
      if (changed) {
        latest.current = next
        setRects(next)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [hover, selected, drop, handleFor, hidden, count])

  const box = (r: Rect, className: string) => (
    <div
      className={`fixed pointer-events-none ${className}`}
      style={{ top: r.top, left: r.left, width: r.width, height: r.height }}
    />
  )

  return (
    <div {...{ [UI_ATTR]: '' }} className="contents font-sans">
      {rects.hidden.map(
        ({ id, rect: r }) =>
          r && (
            <div
              key={id}
              className="fixed pointer-events-none z-70 rounded-sm bg-neutral-900/90 px-2 py-0.5 text-[11px] font-medium text-white"
              style={{ top: Math.max(r.top + 8, 8), left: r.left + 8 }}
            >
              Hidden from visitors
            </div>
          )
      )}
      {rects.hover && box(rects.hover, 'z-[70] outline outline-2 -outline-offset-2 outline-dashed outline-sky-400')}
      {rects.selected && box(rects.selected, 'z-[70] outline outline-2 -outline-offset-2 outline-sky-500')}
      {rects.drop !== null && (
        <div
          className="fixed left-0 right-0 z-80 h-1 -translate-y-1/2 bg-sky-500 pointer-events-none"
          style={{ top: rects.drop }}
        >
          <span className="absolute left-1/2 -translate-x-1/2 -top-3 rounded-full bg-sky-500 px-2 py-0.5 text-[11px] font-semibold text-white">
            Drop here
          </span>
        </div>
      )}
      {rects.handle && handle && (
        <div
          className="fixed z-90 -translate-x-1/2"
          style={{ top: Math.max(rects.handle.top, 0), left: rects.handle.left + rects.handle.width / 2 }}
        >
          {handle}
        </div>
      )}
      {!count && (
        <div className="fixed inset-x-0 top-1/3 z-70 mx-auto w-fit max-w-sm rounded border-2 border-dashed border-sky-400 bg-black/70 px-6 py-8 text-center text-sm text-white">
          This page is empty. Drag a block here from the left, or click one to add it.
        </div>
      )}
    </div>
  )
}
