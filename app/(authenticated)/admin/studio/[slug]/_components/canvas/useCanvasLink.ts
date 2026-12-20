'use client'

import { useEffect, useRef, type RefObject } from 'react'
import type { PageDocument } from '@/lib/studio/document'
import { receive, send, type BlockAction, type ToCanvas, type ToEditor } from '../protocol'

interface Options {
  frame: RefObject<HTMLIFrameElement | null>
  doc: PageDocument
  /** A saved version to show instead of the draft, read-only. */
  version: PageDocument | null
  selected: string | null
  onSelect: (id: string | null) => void
  onAction: (action: BlockAction, id: string) => void
  onDrop: (type: string, index: number) => void
  onKey: (key: string, meta: boolean, shift: boolean) => void
}

/**
 * The editor's side of its conversation with the canvas: keeps the canvas
 * showing the draft (or a saved version), and passes on what happens there.
 */
export function useCanvasLink({ frame, doc, version, selected, onSelect, onAction, onDrop, onKey }: Options) {
  // what the canvas should show, kept for a canvas that (re)loads later
  const showing = useRef<ToCanvas | null>(null)
  useEffect(() => {
    showing.current = version ? { kind: 'doc', doc: version, readOnly: true } : { kind: 'doc', doc }
    send(frame.current?.contentWindow, showing.current)
  }, [frame, doc, version])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const canvas = frame.current?.contentWindow
      if (event.source !== canvas) return
      const message = receive<ToEditor>(event)
      if (!message) return
      switch (message.kind) {
        case 'ready':
          if (showing.current) send(canvas, showing.current)
          send(canvas, { kind: 'select', id: selected })
          break
        case 'select':
          onSelect(message.id)
          break
        case 'action':
          onAction(message.action, message.id)
          break
        case 'drop':
          onDrop(message.type, message.index)
          break
        case 'key':
          onKey(message.key, message.meta, message.shift)
          break
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [frame, selected, onSelect, onAction, onDrop, onKey])
}
