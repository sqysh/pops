'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Block, DroppedBlock, PageDocument } from '@/lib/studio/document'
import type { TakeDown } from '@/lib/studio/publishing'
import { BLOCKS } from '@/lib/studio/registry'
import { BlockLibrary } from './_components/panel/BlockLibrary'
import { BlockSettings } from './_components/panel/BlockSettings'
import { EventColor } from './_components/panel/EventColor'
import { HistoryPanel } from './_components/panel/HistoryPanel'
import { useVersionPreview } from './_components/panel/useVersionPreview'
import { Navigator } from './_components/panel/Navigator'
import { ConflictBanner, DroppedNotice, Toast, VersionBar, type ToastMessage } from './_components/Notices'
import { MobileEditor } from './_components/mobile/MobileEditor'
import { useIsComputer } from './_components/mobile/useIsComputer'
import { AddToMenuDialog } from './_components/publish/AddToMenuDialog'
import { ProblemsBanner } from './_components/publish/ProblemsBanner'
import { PublishButton } from './_components/publish/PublishButton'
import { PublishConfirm } from './_components/publish/PublishConfirm'
import { usePublishing } from './_components/publish/usePublishing'
import { useSchedule } from './_components/publish/useSchedule'
import { ScheduleBar } from './_components/publish/ScheduleBar'
import { ScheduleDialog } from './_components/publish/ScheduleDialog'
import type { StudioSchedule } from '@/lib/actions/page/scheduleStudioPage'
import { DEVICES, TopBar, type Device } from './_components/TopBar'
import { SITE_PAGES_LIST } from './_components/fields/ui'
import { duplicateBlock, insertBlock, moveBlock, nudgeBlock, removeBlock, toggleHidden, updateBlock } from './_components/operations'
import { useCanvasLink } from './_components/canvas/useCanvasLink'
import { send, sitePartOf, SITE_IDS, type BlockAction } from './_components/protocol'
import { useAutosave } from './_components/useAutosave'
import { useHistory } from './_components/useHistory'
import { SqyshTour } from '@/components/studio/tour/SqyshTour'
import { EDITOR_PHONE_TOUR, EDITOR_TOUR } from '@/components/studio/tour/steps'
import { SitePanel } from './_components/site/SitePanel'
import type { SiteParts } from './_components/site/loadSiteParts'

interface Props {
  slug: string
  title: string
  path: string
  doc: PageDocument
  revision: number
  sitePaths: string[]
  /** Blocks in the stored draft that couldn't be read and were left out. */
  dropped: DroppedBlock[]
  /** What visitors see now, while the page is live in Studio. */
  published: PageDocument | null
  /** Whether the page is Studio's (live or offline) rather than the site's old built-in page. */
  /** One of the site's own pages, rather than one made in Studio. */
  builtIn: boolean
  takeDown: TakeDown
  /** The site header and footer, edited here when selected. */
  site: SiteParts
  /** When the page goes live and offline by itself, and why a scheduled change didn't happen. */
  schedule: StudioSchedule
  scheduleNote: string | null
}

/** Typing in a field keeps the field's own undo, and a dialog keeps Escape to close itself; the editor's shortcuts apply everywhere else. */
const isTyping = (target: EventTarget | null) => !!(target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"], dialog')

/** Which panel selecting this shows: the blocks to add, a block's settings, or the site header's or footer's. */
const panelFor = (id: string | null) => (!id ? 'library' : sitePartOf(id) ? 'site' : 'block')

/** Studio's page editor, laid out like Elementor: the panel on the left, the page in the middle, the Navigator on the right. */
export function StudioEditorClient({ slug, title, path, doc: initialDoc, revision, sitePaths, dropped, published, builtIn, takeDown, site, schedule: initialSchedule, scheduleNote }: Props) {
  const { doc, docRef, commit, undo, redo, canUndo, canRedo } = useHistory(initialDoc)
  // a phone gets the phone layout (the parts in a list); null until the browser says which
  const computer = useIsComputer()
  const { save, publish } = useAutosave({ slug, doc, docRef, revision })

  const [selected, setSelected] = useState<string | null>(null)
  const [panel, setPanel] = useState<'library' | 'block' | 'site' | 'history' | 'color'>('library')
  const [navigator, setNavigator] = useState(true)
  const [device, setDevice] = useState<Device>('desktop')
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const clearToast = useCallback(() => setToast(null), [])
  const frame = useRef<HTMLIFrameElement>(null)
  const canvas = () => frame.current?.contentWindow

  const scheduling = useSchedule({ slug, initial: initialSchedule, note: scheduleNote, notify: setToast })
  const publishing = usePublishing({
    slug,
    path,
    doc,
    published,
    builtIn,
    takeDown,
    publish,
    notify: setToast,
    onPublished: scheduling.published,
    onTakenOffline: scheduling.takenOffline
  })
  const versions = useVersionPreview({ slug, commit, notify: setToast })
  const { preview, close: closePreview } = versions

  /* ── Changing the page ── */

  const select = useCallback((id: string | null, scroll = false) => {
    setSelected(id)
    setPanel(panelFor(id))
    closePreview()
    send(frame.current?.contentWindow, { kind: 'select', id, scroll })
  }, [closePreview])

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
        setToast({ message: `${name} deleted.`, undo: true })
      }
    },
    [commit, docRef, select, selected]
  )

  const onKey = useCallback(
    (key: string, meta: boolean, shift: boolean) => {
      // a saved version on show can't be changed; Escape goes back to the draft
      if (preview) return key === 'Escape' ? closePreview() : undefined
      // the site header and footer can't be duplicated or deleted
      if (sitePartOf(selected) && (key === 'Delete' || key === 'Backspace' || (meta && key.toLowerCase() === 'd'))) return
      const k = key.toLowerCase()
      if (meta && k === 'z') return shift ? redo() : undo()
      if (meta && k === 'y') return redo()
      if (meta && k === 'd' && selected) return act('duplicate', selected)
      if ((key === 'Delete' || key === 'Backspace') && selected) return act('delete', selected)
      if (key === 'Escape') select(null)
    },
    [act, closePreview, preview, redo, select, selected, undo]
  )

  /* ── Talking to the canvas ── */

  const fromCanvas = useCallback((id: string | null) => {
    setSelected(id)
    setPanel(panelFor(id))
  }, [])
  useCanvasLink({ frame, doc, version: preview?.doc ?? null, selected, onSelect: fromCanvas, onAction: act, onDrop: add, onKey })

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
  const part = panel === 'site' ? sitePartOf(selected) : null
  const heading = editing
    ? `Edit ${BLOCKS[block.type]?.name}`
    : part
      ? `Edit Site ${part}`
      : panel === 'history'
        ? 'History'
        : panel === 'color'
          ? 'Event color'
          : 'Add a block'
  // after the header or footer is saved, the page draws it afresh
  const reloadCanvas = () => canvas()?.location.reload()
  const toggleHistory = () => {
    select(null)
    if (panel !== 'history') setPanel('history')
  }
  const toggleColor = () => {
    select(null)
    if (panel !== 'color') setPanel('color')
  }
  const changeBlock = (change: (b: Block) => Block, group: string) => {
    if (block) commit(updateBlock(docRef.current, block.id, change), group)
  }

  const datalist = (
    <datalist id={SITE_PAGES_LIST}>
      {sitePaths.map((p) => (
        <option key={p} value={p} />
      ))}
    </datalist>
  )
  const publishButton = (
    <PublishButton
      label={publishing.label}
      busy={publishing.busy}
      disabled={!!preview || save.state === 'conflict'}
      onPublish={publishing.requestPublish}
      {...publishing.menu}
      onSchedule={scheduling.open}
    />
  )
  const banners = (
    <>
      <ScheduleBar
        schedule={scheduling.schedule}
        note={scheduling.note}
        live={publishing.live}
        onChange={scheduling.open}
        onRemove={() => void scheduling.save({ publishAt: null, offlineAt: null })}
      />
      {save.state === 'conflict' && <ConflictBanner by={save.by} at={save.at} />}
      {publishing.problems.length > 0 && (
        <ProblemsBanner problems={publishing.problems} onShow={(id) => select(id, true)} onClose={publishing.closeProblems} />
      )}
    </>
  )
  const sitePanel = <SitePanel parts={site} part={part} onSaved={reloadCanvas} />
  const blockSettings = editing ? (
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
  ) : null
  const dialogs = (
    <>
      {publishing.confirming && (
        <PublishConfirm
          confirming={publishing.confirming}
          title={title}
          path={path}
          offlineShows={takeDown.offlineShows}
          onConfirm={publishing.confirm}
          onCancel={publishing.cancel}
        />
      )}
      {publishing.offerMenu && <AddToMenuDialog title={title} path={path} onClose={publishing.closeMenuOffer} notify={setToast} />}
      {scheduling.editing && (
        <ScheduleDialog
          schedule={scheduling.schedule}
          live={publishing.live}
          canTakeOffline={takeDown.offline}
          saving={scheduling.saving}
          onSave={(change) => void scheduling.save(change)}
          onCancel={scheduling.close}
        />
      )}
      {toast && <Toast toast={toast} onUndo={undo} onDone={clearToast} />}
    </>
  )

  if (computer === null) return <div className="fixed inset-0 bg-neutral-200" aria-busy="true" />

  if (!computer)
    return (
      <>
        {datalist}
        <MobileEditor
          slug={slug}
          title={title}
          save={save}
          blocks={doc.blocks}
          selected={selected}
          onSelect={(id) => select(id)}
          editing={editing ? (BLOCKS[block.type]?.name ?? 'Block') : part ? `Site ${part}` : null}
          settings={blockSettings}
          site={sitePanel}
          publish={publishButton}
          banners={banners}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
        />
        {dialogs}
        <SqyshTour tour="editor-phone" steps={EDITOR_PHONE_TOUR} />
      </>
    )

  return (
    <div className="fixed inset-0 flex flex-col bg-neutral-200 font-sans text-sm text-neutral-900">
      {datalist}

      <TopBar
        slug={slug}
        title={title}
        path={path}
        save={save}
        live={publishing.live}
        libraryOpen={panel === 'library'}
        onLibrary={() => select(null)}
        navigatorOpen={navigator}
        onNavigator={() => setNavigator((v) => !v)}
        historyOpen={panel === 'history'}
        onHistory={toggleHistory}
        colorOpen={panel === 'color'}
        onColor={doc.theme === 'gala' ? toggleColor : undefined}
        canUndo={canUndo && !preview}
        canRedo={canRedo && !preview}
        onUndo={undo}
        onRedo={redo}
        device={device}
        onDevice={setDevice}
        publish={publishButton}
      />
      {banners}
      {preview && (
        <VersionBar
          version={preview.version}
          dropped={preview.dropped}
          onRestore={() => {
            versions.restore()
            setSelected(null)
          }}
          onBack={closePreview}
        />
      )}
      <DroppedNotice dropped={dropped} />

      <div className="flex min-h-0 flex-1">
        <aside aria-label={heading} className="flex w-90 shrink-0 flex-col border-r border-neutral-300 bg-white">
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-neutral-200 px-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-700">{heading}</h2>
            {(editing || part || panel === 'history' || panel === 'color') && (
              <button type="button" onClick={() => select(null)} className="text-xs font-medium text-sky-700 hover:underline">
                {editing || part ? 'All blocks' : 'Close'}
              </button>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {sitePanel}
            {part ? null : editing ? (
              blockSettings
            ) : panel === 'color' ? (
              <EventColor accent={doc.accent} onChange={(accent) => commit({ ...docRef.current, accent }, 'accent')} />
            ) : panel === 'history' ? (
              <HistoryPanel
                slug={slug}
                live={publishing.live}
                publishes={publishing.publishes}
                previewing={preview?.version.id ?? null}
                opening={versions.opening}
                onPreview={versions.show}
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
            onSelectSite={(which) => select(SITE_IDS[which], true)}
            onMove={(id, to) => commit(moveBlock(docRef.current, id, to))}
            onNudge={(id, by) => commit(nudgeBlock(docRef.current, id, by))}
            onToggleHidden={(id) => act('hide', id)}
            onClose={() => setNavigator(false)}
          />
        )}
      </div>

      {dialogs}
      <SqyshTour tour="editor" steps={EDITOR_TOUR} />
    </div>
  )
}
