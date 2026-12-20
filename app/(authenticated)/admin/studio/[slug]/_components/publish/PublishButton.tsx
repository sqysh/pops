'use client'

import { useEffect, useRef, useState } from 'react'
import { CalendarClock, ChevronDown, ExternalLink, Loader2 } from 'lucide-react'

export type PublishLabel = 'Publish' | 'Update' | 'Published'

interface Props {
  label: PublishLabel
  busy: boolean
  disabled: boolean
  onPublish: () => void
  /** The live page's address, while it is live. */
  liveHref: string | null
  onTakeOffline: (() => void) | null
  /** Opens the schedule: when the page goes live, and offline, by itself. */
  onSchedule: () => void
}

const ITEM = 'flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-neutral-100'

/**
 * Elementor's green Publish button: "Publish" for a page that isn't live,
 * "Update" once it is and has changed, and a quiet "Published" when what's
 * live is what's here. The arrow beside it holds the ways to take it down.
 */
export function PublishButton({ label, busy, disabled, onPublish, liveHref, onTakeOffline, onSchedule }: Props) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  // scheduling is always there, so the menu always is
  const hasMenu = true

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menu.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const choose = (action: () => void) => () => {
    setOpen(false)
    action()
  }

  return (
    <div ref={menu} className="relative ml-1 flex">
      <button
        type="button"
        onClick={onPublish}
        disabled={disabled || busy || label === 'Published'}
        className={`flex h-9 items-center gap-1.5 bg-emerald-600 px-4 text-xs font-semibold uppercase tracking-wide text-white hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600 ${hasMenu ? 'rounded-l' : 'rounded'}`}
      >
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
        {busy ? 'Working…' : label}
      </button>
      {hasMenu && (
        <button
          type="button"
          aria-label="More publishing options"
          aria-haspopup="menu"
          aria-expanded={open}
          disabled={busy}
          onClick={() => setOpen((v) => !v)}
          className="grid h-9 w-8 place-items-center rounded-r border-l border-emerald-800/40 bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {open && (
        <div role="menu" className="absolute right-0 top-full z-40 mt-1 w-64 rounded border border-neutral-200 bg-white py-1 text-sm text-neutral-900 shadow-xl">
          <button type="button" role="menuitem" onClick={choose(onSchedule)} className={ITEM}>
            <CalendarClock className="h-4 w-4 text-neutral-500" aria-hidden="true" /> Schedule…
          </button>
          {liveHref && (
            <a role="menuitem" href={liveHref} target="_blank" rel="noopener" onClick={() => setOpen(false)} className={ITEM}>
              <ExternalLink className="h-4 w-4 text-neutral-500" aria-hidden="true" /> View the live page<span className="sr-only"> (opens in new tab)</span>
            </a>
          )}
          {onTakeOffline && (
            <button type="button" role="menuitem" onClick={choose(onTakeOffline)} className={`${ITEM} text-red-700`}>
              Take offline
            </button>
          )}
        </div>
      )}
    </div>
  )
}
