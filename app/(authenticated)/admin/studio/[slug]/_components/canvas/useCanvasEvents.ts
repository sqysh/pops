'use client'

import { useEffect, useRef } from 'react'
import { BLOCK_ATTR, SITE_ATTR, UI_ATTR, dropIndex, selectableOf } from './canvasDom'
import { DRAG_TYPE, send } from '../protocol'

interface Handlers {
  /** A block, or the site header or footer, was clicked (its selection id). */
  onSelect: (id: string | null) => void
  /** The block under the pointer changed. */
  onHover: (id: string | null) => void
  /** A block dragged from the library is over the page: where it would land, or null once it leaves. */
  onDropAt: (index: number | null) => void
}

/**
 * The canvas's mouse, keyboard and drag handling. Clicks select blocks instead
 * of following links, the editor's shortcuts are passed up to the editor, and
 * a block dropped from the library is reported with where it landed.
 */
export function useCanvasEvents(handlers: Handlers) {
  // the latest handlers, without re-attaching every listener when they change
  const latest = useRef(handlers)
  useEffect(() => {
    latest.current = handlers
  })

  useEffect(() => {
    const onSelect = (id: string | null) => latest.current.onSelect(id)
    const onHover = (id: string | null) => latest.current.onHover(id)
    const onDropAt = (index: number | null) => latest.current.onDropAt(index)

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element
      if (target.closest(`[${UI_ATTR}]`)) return
      const block = target.closest(`[${BLOCK_ATTR}]`)
      if (block) {
        // clicking a button or link inside a block selects the block instead
        e.preventDefault()
        e.stopPropagation()
        onSelect(block.getAttribute(BLOCK_ATTR))
      } else if (target.closest(`[${SITE_ATTR}]`)) {
        // the site header and footer are selected too, and still open their dropdowns, but never leave the editor
        if (target.closest('a')) e.preventDefault()
        onSelect(selectableOf(target))
      } else if (target.closest('a')) {
        e.preventDefault()
      }
    }
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Element
      if (target.closest(`[${UI_ATTR}]`)) return
      onHover(selectableOf(target))
    }
    const onLeave = () => onHover(null)
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      const editorKey =
        (meta && ['z', 'y', 'd'].includes(e.key.toLowerCase())) || ['Delete', 'Backspace', 'Escape'].includes(e.key)
      if (!editorKey) return
      e.preventDefault()
      send(window.parent, { kind: 'key', key: e.key, meta, shift: e.shiftKey })
    }
    const isBlockDrag = (e: DragEvent) => !!e.dataTransfer?.types.includes(DRAG_TYPE)
    const onDragOver = (e: DragEvent) => {
      if (!isBlockDrag(e)) return
      e.preventDefault()
      e.dataTransfer!.dropEffect = 'copy'
      onDropAt(dropIndex(e.clientY))
    }
    const onDrop = (e: DragEvent) => {
      if (!isBlockDrag(e)) return
      e.preventDefault()
      const type = e.dataTransfer!.getData(DRAG_TYPE)
      onDropAt(null)
      if (type) send(window.parent, { kind: 'drop', type, index: dropIndex(e.clientY) })
    }
    const onDragLeave = (e: DragEvent) => {
      if (!e.relatedTarget) onDropAt(null)
    }

    document.addEventListener('click', onClick, true)
    document.addEventListener('mouseover', onPointer)
    document.documentElement.addEventListener('mouseleave', onLeave)
    document.addEventListener('keydown', onKey)
    document.addEventListener('dragover', onDragOver)
    document.addEventListener('drop', onDrop)
    document.addEventListener('dragleave', onDragLeave)
    return () => {
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('mouseover', onPointer)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('dragover', onDragOver)
      document.removeEventListener('drop', onDrop)
      document.removeEventListener('dragleave', onDragLeave)
    }
  }, [])
}
