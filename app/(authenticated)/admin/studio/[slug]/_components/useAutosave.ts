'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { publishStudioPage } from '@/lib/actions/page/publishStudioPage'
import { saveStudioDraft } from '@/lib/actions/page/saveStudioDraft'
import type { PageDocument } from '@/lib/studio/document'

export type SaveState =
  | { state: 'saved'; at: string | null }
  | { state: 'unsaved' | 'saving' }
  | { state: 'error'; message: string }
  /** Someone else saved in between; saving stops until the page is reloaded. */
  | { state: 'conflict'; by: string | null; at: string | null }

const AUTOSAVE_MS = 1200
const RETRY_MS = 5000
const UNSAVED: SaveState = { state: 'unsaved' }

/** What the server says to a save or a publish. */
type Written = { success: true; revision: number; savedAt: string } | { success: false; error: string; conflict?: { by: string | null; at: string | null } }

/**
 * Saves the draft a moment after each change, one save at a time, retrying
 * after a failure. Stops for good if someone else saved in between, rather
 * than overwrite them, and warns before leaving with changes unsaved.
 * Publishing goes through the same queue, so a publish and a save never cross.
 */
export function useAutosave({ slug, doc, docRef, revision: initialRevision }: { slug: string; doc: PageDocument; docRef: RefObject<PageDocument>; revision: number }) {
  const [save, setSave] = useState<SaveState>({ state: 'saved', at: null })
  // the page as last saved: kept as state for drawing, and as a ref for the save itself, which runs outside render
  const [savedDoc, setSavedDoc] = useState(doc)
  const lastSaved = useRef(doc)
  const revision = useRef(initialRevision)
  // the save or publish on its way, if any
  const inFlight = useRef<Promise<unknown> | null>(null)
  const stopped = useRef(false)

  /** Sends the page as it is now with `write`, and keeps track of what the server then holds. */
  const send = useCallback(
    async <R extends Written>(write: (doc: PageDocument, revision: number) => Promise<R>): Promise<R | null> => {
      const sending = docRef.current
      const pending = write(sending, revision.current).catch(() => null)
      inFlight.current = pending
      const result = await pending
      inFlight.current = null

      if (result?.success) {
        revision.current = result.revision
        lastSaved.current = sending
        setSavedDoc(sending)
        setSave({ state: 'saved', at: result.savedAt })
      } else if (result?.success === false && result.conflict) {
        stopped.current = true
        setSave({ state: 'conflict', by: result.conflict.by, at: result.conflict.at })
      }
      return result
    },
    [docRef]
  )

  const flush = useCallback(async () => {
    if (inFlight.current || stopped.current || docRef.current === lastSaved.current) return
    setSave({ state: 'saving' })
    const result = await send((d, r) => saveStudioDraft(slug, d, r))
    if (result?.success || (result?.success === false && result.conflict)) return
    setSave({ state: 'error', message: (result?.success === false && result.error) || 'The page couldn’t be saved. Check your connection; Studio will keep trying.' })
  }, [slug, docRef, send])

  /**
   * Publishes the page as it is on screen, once any save on its way has landed, with the page
   * that was sent. Null once saving has stopped over a conflict, since the editor already says so.
   */
  const publish = useCallback(async () => {
    while (inFlight.current) await inFlight.current
    if (stopped.current) return null
    let sent = docRef.current
    const result = await send((d, r) => {
      sent = d
      return publishStudioPage(slug, d, r)
    })
    return { result, doc: sent }
  }, [slug, docRef, send])

  // a moment after the last change, and again when a save finishes if more was typed meanwhile
  useEffect(() => {
    if (doc === savedDoc || stopped.current) return
    const t = setTimeout(flush, AUTOSAVE_MS)
    return () => clearTimeout(t)
  }, [doc, savedDoc, flush])

  // keep trying after a failed save
  useEffect(() => {
    if (save.state !== 'error') return
    const t = setTimeout(flush, RETRY_MS)
    return () => clearTimeout(t)
  }, [save, flush])

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (docRef.current !== lastSaved.current && !stopped.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [docRef])

  // "unsaved" is worked out here, not stored: setting it on every key queued another redraw of the
  // editor each time, and fast typing then tripped React's "Maximum update depth" guard
  return { save: save.state === 'saved' && doc !== savedDoc ? UNSAVED : save, publish }
}
