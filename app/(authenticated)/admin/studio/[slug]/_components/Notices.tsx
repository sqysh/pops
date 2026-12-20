'use client'

import { useEffect } from 'react'
import type { StudioVersion } from '@/lib/actions/page/getStudioVersions'
import type { DroppedBlock } from '@/lib/studio/document'
import { BLOCKS } from '@/lib/studio/registry'
import { formatDateTime } from '@/lib/utils/date.utils'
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
export function DroppedNotice({ dropped }: { dropped: DroppedBlock[] }) {
  if (!dropped.length) return null
  const one = dropped.length === 1
  // by the name Robyn knows the block by; the type and id go to the error log
  const names = new Intl.ListFormat('en', { type: 'conjunction' }).format(
    dropped.map(({ type }) => {
      const name = BLOCKS[type]?.name
      return name ? `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name} block` : 'a kind of block Studio no longer has'
    })
  )
  return (
    <div role="status" className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-amber-950">
      {one ? 'One block' : `${dropped.length} blocks`} in this draft couldn’t be read and {one ? 'was' : 'were'} left out: {names}. Saving keeps the draft
      without {one ? 'it' : 'them'}.
    </div>
  )
}

/** A message for the bottom of the editor, with Undo or a link to follow. */
export interface ToastMessage {
  message: string
  undo?: boolean
  href?: string
}

/** A short message at the bottom, with Undo or a link to follow, gone after a few seconds. */
export function Toast({ toast, onUndo, onDone }: { toast: ToastMessage; onUndo: () => void; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 6000)
    return () => clearTimeout(t)
  }, [toast, onDone])

  return (
    <div role="status" className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded bg-neutral-900 px-4 py-2.5 text-white shadow-lg">
      {toast.message}
      {toast.undo && (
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
      )}
      {toast.href && (
        <a href={toast.href} target="_blank" rel="noopener" className="whitespace-nowrap font-semibold text-sky-300 hover:underline">
          View page<span className="sr-only"> (opens in new tab)</span>
        </a>
      )}
    </div>
  )
}

/** Above the page while it shows a saved version instead of the draft. */
export function VersionBar({ version, dropped, onRestore, onBack }: { version: StudioVersion; dropped: number; onRestore: () => void; onBack: () => void }) {
  return (
    <div role="status" className="flex items-center gap-3 border-b border-sky-300 bg-sky-50 px-4 py-2 text-sky-950">
      <span className="flex-1">
        Showing the version from {formatDateTime(version.at)}
        {version.by && version.by !== 'studio-migrate' ? `, by ${version.by}` : ''}. Your draft is unchanged.
        {dropped > 0 && ` ${dropped === 1 ? 'One block' : `${dropped} blocks`} in it couldn’t be read and ${dropped === 1 ? 'is' : 'are'} left out.`}
      </span>
      <button type="button" onClick={onBack} className="h-8 shrink-0 rounded px-3 text-xs font-semibold text-sky-900 hover:bg-sky-100">
        Back to my draft
      </button>
      <button type="button" onClick={onRestore} className="h-8 shrink-0 rounded bg-sky-700 px-3 text-xs font-semibold text-white hover:bg-sky-800">
        Restore this version
      </button>
    </div>
  )
}
