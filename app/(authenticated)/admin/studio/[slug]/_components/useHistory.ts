'use client'

import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { PageDocument } from '@/lib/studio/document'

interface History {
  past: PageDocument[]
  present: PageDocument
  future: PageDocument[]
  /** Changes to the same field in quick succession undo together, like typing a word. */
  group: string | null
  at: number
}

const GROUP_MS = 1500
const MAX_STEPS = 100

/**
 * The page being edited, with undo and redo for this visit. `docRef` always
 * holds the latest document, for event handlers and saving, which run outside render.
 */
export function useHistory(initial: PageDocument) {
  const [history, setHistory] = useState<History>({ past: [], present: initial, future: [], group: null, at: 0 })
  const doc = history.present
  const docRef = useRef(doc)
  useLayoutEffect(() => {
    docRef.current = doc
  }, [doc])

  /** Makes `next` the page; `group` names the field being typed in, so a word undoes at once. */
  const commit = useCallback((next: PageDocument, group: string | null = null) => {
    setHistory((h) => {
      if (next === h.present) return h
      const now = Date.now()
      const merge = group !== null && h.group === group && now - h.at < GROUP_MS
      return { past: merge ? h.past : [...h.past.slice(1 - MAX_STEPS), h.present], present: next, future: [], group, at: now }
    })
  }, [])

  const undo = useCallback(
    () =>
      setHistory((h) =>
        h.past.length ? { past: h.past.slice(0, -1), present: h.past.at(-1)!, future: [h.present, ...h.future], group: null, at: 0 } : h
      ),
    []
  )

  const redo = useCallback(
    () =>
      setHistory((h) =>
        h.future.length ? { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1), group: null, at: 0 } : h
      ),
    []
  )

  return { doc, docRef, commit, undo, redo, canUndo: history.past.length > 0, canRedo: history.future.length > 0 }
}
