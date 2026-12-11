'use client'

// the link back to Pages is a full page load, so the browser can warn about unsaved changes
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect } from 'react'
import { clockTime } from './TopBar'

/* Messages the editor shows over or above the page. */

/** Someone else saved this page while it was open here; nothing more is saved until a reload. */
export function ConflictBanner({ by, at }: { by: string | null; at: string | null }) {
  return (
    <div role="alert" className="flex items-center gap-3 border-b border-amber-300 bg-amber-50 px-4 py-2 text-amber-950">
      <span className="flex-1">
        {by ?? 'Someone else'} saved this page{at ? ` at ${clockTime(at)}` : ''} while you were editing, so your latest changes weren’t saved. Reload to see their
        version, then make your changes again.
      </span>
      <button type="button" onClick={() => window.location.reload()} className="h-8 shrink-0 bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-700">
        Reload
      </button>
    </div>
  )
}

/** Blocks in the stored draft that couldn't be read, so the editor left them out. */
export function DroppedNotice({ dropped }: { dropped: string[] }) {
  if (!dropped.length) return null
  const one = dropped.length === 1
  return (
    <div role="status" className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-amber-950">
      {one ? 'One block' : `${dropped.length} blocks`} in this draft couldn’t be read and {one ? 'was' : 'were'} left out ({dropped.join(', ')}). Saving keeps the
      draft without {one ? 'it' : 'them'}.
    </div>
  )
}

/** A short message at the bottom with an Undo button, gone after a few seconds. */
export function UndoToast({ message, onUndo, onDone }: { message: string; onUndo: () => void; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 6000)
    return () => clearTimeout(t)
  }, [message, onDone])

  return (
    <div role="status" className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded bg-neutral-900 px-4 py-2.5 text-white shadow-lg">
      {message}
      <button
        type="button"
        onClick={() => {
          onUndo()
          onDone()
        }}
        className="font-semibold text-sky-300 hover:underline"
      >
        Undo
      </button>
    </div>
  )
}

/** Covers the editor on phones and small tablets, where there isn't room for the panel and the page. */
export function SmallScreen({ slug }: { slug: string }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-neutral-900 p-8 text-center text-white lg:hidden">
      <div className="grid max-w-sm gap-3">
        <p className="text-lg font-semibold">Studio needs a bigger screen</p>
        <p className="text-white/70">Open this page on a computer to edit it. You can still preview it here.</p>
        <a href={`/api/studio/preview?slug=${encodeURIComponent(slug)}`} className="justify-self-center rounded bg-white/10 px-4 py-2 font-medium hover:bg-white/20">
          Preview the draft
        </a>
        <a href="/admin/studio" className="text-sm text-white/70 underline">
          Back to Pages
        </a>
      </div>
    </div>
  )
}
