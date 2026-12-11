'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Block, PageDocument } from '@/lib/studio/document'
import { BLOCKS } from '@/lib/studio/registry'
import { BlockLibrary } from './_components/panel/BlockLibrary'
import { BlockSettings } from './_components/panel/BlockSettings'
import { Navigator } from './_components/panel/Navigator'
import { ConflictBanner, DroppedNotice, SmallScreen, UndoToast } from './_components/Notices'
import { DEVICES, TopBar, type Device } from './_components/TopBar'
import { SITE_PAGES_LIST } from './_components/fields/ui'
import { duplicateBlock, insertBlock, moveBlock, nudgeBlock, removeBlock, toggleHidden, updateBlock } from './_components/operations'
import { receive, send, type BlockAction, type ToEditor } from './_components/protocol'
import { useAutosave } from './_components/useAutosave'
import { useHistory } from './_components/useHistory'

interface Props {
  slug: string
  title: string
  path: string
  doc: PageDocument
  revision: number
  sitePaths: string[]
  /** Blocks in the stored draft that couldn't be read and were left out. */
  dropped: string[]
}

/** Typing in a field keeps the field's own undo; the editor's shortcuts apply everywhere else. */
const isTyping = (target: EventTarget | null) => !!(target as HTMLElement | null)?.closest('input, textarea, select, [contenteditable="true"]')

/** Studio's page editor, laid out like Elementor: the panel on the left, the page in the middle, the Navigator on the right. */
export function StudioEditorClient({ slug, title, path, doc: initialDoc, revision, sitePaths, dropped }: Props) {
  const { doc, docRef, commit, undo, redo, canUndo, canRedo } = useHistory(initialDoc)
  const save = useAutosave({ slug, doc, docRef, revision })

  const [selected, setSelected] = useState<string | null>(null)
  const [panel, setPanel] = useState<'library' | 'block'>('library')
  const [navigator, setNavigator] = useState(true)
  const [device, setDevice] = useState<Device>('desktop')
  const [toast, setToast] = useState<string | null>(null)
  const clearToast = useCallback(() => setToast(null), [])
  const frame = useRef<HTMLIFrameElement>(null)
  const canvas = () => frame.current?.contentWindow

  /* ── Changing the page ── */

  const select = useCallback((id: string | null, scroll = false) => {
    setSelected(id)
    setPanel(id ? 'block' : 'library')
    send(frame.current?.contentWindow, { kind: 'select', id, scroll })
  }, [])

  /** Adds a block at `index`, or below the selected block, or at the end. */
  const add = useCallback(
    (type: string, index?: number) => {
      const current = docRef.current
      const at = index ?? (selected ? current.blocks.findIndex((b) => b.id === selected) + 1 : current.blocks.length)
      const { doc: next, id } = insertBlock(current, type, at)
      commit(next)
      select(id, true)
    },
    [commit, docRef, select, selected]
  )

  const act = useCallback(
    (action: BlockAction, id: string) => {
      const current = docRef.current
      if (action === 'up' || action === 'down') commit(nudgeBlock(current, id, action === 'up' ? -1 : 1))
      if (action === 'hide') commit(toggleHidden(current, id))
      if (action === 'duplicate') {
        const { doc: next, id: copy } = duplicateBlock(current, id)
        commit(next)
        if (copy) select(copy, true)
      }
      if (action === 'delete') {
        const name = BLOCKS[current.blocks.find((b) => b.id === id)?.type ?? '']?.name ?? 'Block'
        commit(removeBlock(current, id))
        if (selected === id) select(null)
        setToast(`${name} deleted.`)
      }
    },
    [commit, docRef, select, selected]
  )

  const onKey = useCallback(
    (key: string, meta: boolean, shift: boolean) => {
      const k = key.toLowerCase()
      if (meta && k === 'z') return shift ? redo() : undo()
      if (meta && k === 'y') return redo()
      if (meta && k === 'd' && selected) return act('duplicate', selected)
      if ((key === 'Delete' || key === 'Backspace') && selected) return act('delete', selected)
      if (key === 'Escape') select(null)
    },
    [act, redo, select, selected, undo]
  )

  /* ── Talking to the canvas ── */

  useEffect(() => {
    send(canvas(), { kind: 'doc', doc })
  }, [doc])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return
      const message = receive<ToEditor>(event)
      if (!message) return
      switch (message.kind) {
        case 'ready':
          send(canvas(), { kind: 'doc', doc: docRef.current })
          send(canvas(), { kind: 'select', id: selected })
          break
        case 'select':
          setSelected(message.id)
          setPanel(message.id ? 'block' : 'library')
          break
        case 'action':
          act(message.action, message.id)
          break
        case 'drop':
          add(message.type, message.index)
          break
        case 'key':
          onKey(message.key, message.meta, message.shift)
          break
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [act, add, docRef, onKey, selected])

  // the same shortcuts while the panel has focus (the canvas forwards its own)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return
      const meta = e.metaKey || e.ctrlKey
      const ours = (meta && ['z', 'y', 'd'].includes(e.key.toLowerCase())) || ((e.key === 'Delete' || e.key === 'Backspace') && selected) || e.key === 'Escape'
      if (!ours) return
      e.preventDefault()
      onKey(e.key, meta, e.shiftKey)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onKey, selected])

  /* ── Drawing ── */

  const block = doc.blocks.find((b) => b.id === selected) ?? null
  const editing = panel === 'block' && block
  const changeBlock = (change: (b: Block) => Block, group: string) => {
    if (block) commit(updateBlock(docRef.current, block.id, change), group)
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-neutral-200 font-sans text-sm text-neutral-900">
      <datalist id={SITE_PAGES_LIST}>
        {sitePaths.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>

      <TopBar
        slug={slug}
        title={title}
        path={path}
        save={save}
        libraryOpen={panel === 'library'}
        onLibrary={() => select(null)}
        navigatorOpen={navigator}
        onNavigator={() => setNavigator((v) => !v)}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        device={device}
        onDevice={setDevice}
      />
      {save.state === 'conflict' && <ConflictBanner by={save.by} at={save.at} />}
      <DroppedNotice dropped={dropped} />

      <div className="flex min-h-0 flex-1">
        <aside aria-label={editing ? `Edit ${BLOCKS[block.type]?.name}` : 'Add a block'} className="flex w-90 shrink-0 flex-col border-r border-neutral-300 bg-white">
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-neutral-200 px-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-700">{editing ? `Edit ${BLOCKS[block.type]?.name}` : 'Add a block'}</h2>
            {editing && (
              <button type="button" onClick={() => select(null)} className="text-xs font-medium text-sky-700 hover:underline">
                All blocks
              </button>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {editing ? (
              <BlockSettings
                key={block.id}
                block={block}
                theme={doc.theme}
                takenAnchors={doc.blocks.filter((b) => b.id !== block.id && b.anchor).map((b) => b.anchor)}
                onChange={changeBlock}
                onDuplicate={() => act('duplicate', block.id)}
                onToggleHidden={() => act('hide', block.id)}
                onDelete={() => act('delete', block.id)}
              />
            ) : (
              <BlockLibrary theme={doc.theme} onAdd={(type) => add(type)} onDragStart={() => undefined} onDragEnd={() => send(canvas(), { kind: 'dragEnd' })} />
            )}
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 justify-center overflow-hidden bg-neutral-300">
          <iframe
            ref={frame}
            src={`/admin/studio/${encodeURIComponent(slug)}/canvas`}
            title={`${title} as visitors will see it`}
            className={`h-full bg-black transition-[width] duration-300 ${device === 'desktop' ? '' : 'shadow-xl'}`}
            style={{ width: DEVICES.find((d) => d.key === device)!.width }}
          />
        </main>

        {navigator && (
          <Navigator
            blocks={doc.blocks}
            selected={selected}
            onSelect={(id) => select(id, true)}
            onMove={(id, to) => commit(moveBlock(docRef.current, id, to))}
            onNudge={(id, by) => commit(nudgeBlock(docRef.current, id, by))}
            onToggleHidden={(id) => act('hide', id)}
            onClose={() => setNavigator(false)}
          />
        )}
      </div>

      {toast && <UndoToast message={toast} onUndo={undo} onDone={clearToast} />}
      <SmallScreen slug={slug} />
    </div>
  )
}
