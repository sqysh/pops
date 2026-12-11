'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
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

/**
 * Saves the draft a moment after each change, one save at a time, retrying
 * after a failure. Stops for good if someone else saved in between, rather
 * than overwrite them, and warns before leaving with changes unsaved.
 */
export function useAutosave({ slug, doc, docRef, revision: initialRevision }: { slug: string; doc: PageDocument; docRef: RefObject<PageDocument>; revision: number }) {
  const [save, setSave] = useState<SaveState>({ state: 'saved', at: null })
  const revision = useRef(initialRevision)
  const savedDoc = useRef(doc)
  const inFlight = useRef(false)
  const stopped = useRef(false)

  const flush = useCallback(async () => {
    if (inFlight.current || stopped.current) return
    const sending = docRef.current
    if (sending === savedDoc.current) return
    inFlight.current = true
    setSave({ state: 'saving' })
    const result = await saveStudioDraft(slug, sending, revision.current).catch(() => null)
    inFlight.current = false

    if (result?.success) {
      revision.current = result.revision
      savedDoc.current = sending
      setSave(docRef.current !== sending ? { state: 'unsaved' } : { state: 'saved', at: result.savedAt })
    } else if (result?.conflict) {
      stopped.current = true
      setSave({ state: 'conflict', by: result.conflict.by, at: result.conflict.at })
    } else {
      setSave({ state: 'error', message: result?.error ?? 'The page couldn’t be saved. Check your connection; Studio will keep trying.' })
    }
  }, [slug, docRef])

  useEffect(() => {
    if (doc === savedDoc.current || stopped.current) return
    setSave((s) => (s.state === 'saving' ? s : { state: 'unsaved' }))
    const t = setTimeout(flush, AUTOSAVE_MS)
    return () => clearTimeout(t)
  }, [doc, flush])

  // keep trying after a failed save, and catch up after one that finished while more was typed
  useEffect(() => {
    if (save.state !== 'error' && save.state !== 'unsaved') return
    const t = setTimeout(flush, save.state === 'error' ? RETRY_MS : AUTOSAVE_MS)
    return () => clearTimeout(t)
  }, [save, flush])

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (docRef.current !== savedDoc.current && !stopped.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [docRef])

  return save
}
