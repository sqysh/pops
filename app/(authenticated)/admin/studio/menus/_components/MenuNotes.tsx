'use client'

import { X } from 'lucide-react'
import { headerBreakpoint, headerMenuWidth, linkLabel, shownHeader, type HeaderMenu } from '@/lib/studio/menus'
import type { Notice } from './useMenus'

const TONE = {
  ok: 'border-emerald-300 bg-emerald-50 text-emerald-950',
  error: 'border-red-300 bg-red-50 text-red-950',
  conflict: 'border-amber-300 bg-amber-50 text-amber-950'
}

/** What just happened: saved, refused, or someone else's save in the way. */
export function MenuNotice({ notice, onClose }: { notice: Notice; onClose: () => void }) {
  if (!notice) return null
  return (
    <div role={notice.tone === 'ok' ? 'status' : 'alert'} className={`flex items-start gap-3 border-b px-6 py-2.5 ${TONE[notice.tone]}`}>
      <span className="flex-1">{notice.text}</span>
      {notice.tone === 'conflict' ? (
        <button type="button" onClick={() => window.location.reload()} className="h-8 shrink-0 bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-700">
          Reload
        </button>
      ) : (
        <button type="button" onClick={onClose} aria-label="Close" className="grid h-7 w-7 shrink-0 place-items-center rounded hover:bg-black/5">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

/**
 * How wide the header's top row is now, and from which screen width it fits.
 * A longer row switches to the menu button on more screens; this says so,
 * so the change is never a surprise.
 */
export function WidthNote({ menu, hidden, names }: { menu: HeaderMenu; hidden: Record<string, string>; names: Record<string, string> }) {
  // what visitors see: hidden links don't take room
  const labels = shownHeader(menu, Object.keys(hidden)).map((i) => linkLabel(i, names))
  const breakpoint = headerBreakpoint(labels)
  const width = headerMenuWidth(labels)

  if (breakpoint === 1315)
    return (
      <p className="text-xs text-neutral-600">
        The top row is about {width}px wide, so the full menu shows on screens 1315px and wider, as it always has. Narrower screens use the menu button.
      </p>
    )
  return (
    <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
      {breakpoint === 'never'
        ? `The top row is about ${width}px wide, too long for any screen, so every visitor gets the menu button instead.`
        : `The top row is about ${width}px wide, so the full menu now only shows on screens ${breakpoint}px and wider; narrower ones use the menu button.`}{' '}
      Shorter names, or moving links into dropdowns, bring it back to 1315px.
    </p>
  )
}
