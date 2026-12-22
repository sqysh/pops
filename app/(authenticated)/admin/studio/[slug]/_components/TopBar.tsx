'use client'

// the link back to Pages is a full page load, so the browser can warn about unsaved changes
/* eslint-disable @next/next/no-html-link-for-pages */

import type { ReactNode } from 'react'
import { ExternalLink, History, ListTree, Loader2, Monitor, Palette, Plus, Redo2, Smartphone, Tablet, Undo2, X } from 'lucide-react'
import type { SaveState } from './useAutosave'

export type Device = 'desktop' | 'tablet' | 'phone'
export const DEVICES: { key: Device; label: string; width: string; Icon: typeof Monitor }[] = [
  { key: 'desktop', label: 'Desktop', width: '100%', Icon: Monitor },
  { key: 'tablet', label: 'Tablet', width: '834px', Icon: Tablet },
  { key: 'phone', label: 'Phone', width: '390px', Icon: Smartphone }
]

export const clockTime = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '')

interface Props {
  slug: string
  title: string
  path: string
  save: SaveState
  /** Whether visitors see this page's Studio version now. */
  live: boolean
  libraryOpen: boolean
  onLibrary: () => void
  navigatorOpen: boolean
  onNavigator: () => void
  historyOpen: boolean
  onHistory: () => void
  /** The event color button, on event pages only. */
  colorOpen: boolean
  onColor?: () => void
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  device: Device
  onDevice: (d: Device) => void
  /** The Publish button, with its menu. */
  publish: ReactNode
}

/** The editor's top bar, like Elementor's: tools on the left, the page and its save state in the middle, preview and publish on the right. */
export function TopBar(props: Props) {
  const { slug, title, path, save, device, onDevice } = props
  return (
    <header className="flex h-12 shrink-0 items-center gap-1 bg-neutral-900 px-2 text-white">
      <a href="/admin/studio" className="grid h-9 w-9 place-items-center rounded hover:bg-white/10" title="Close and go back to Pages" aria-label="Close and go back to Pages">
        <X className="h-5 w-5" aria-hidden="true" />
      </a>
      <span className="mx-1 h-6 w-px bg-white/15" aria-hidden="true" />
      <TopButton label="Add a block" active={props.libraryOpen} onClick={props.onLibrary}>
        <Plus className="h-5 w-5" aria-hidden="true" />
      </TopButton>
      <TopButton label="Navigator" active={props.navigatorOpen} onClick={props.onNavigator}>
        <ListTree className="h-5 w-5" aria-hidden="true" />
      </TopButton>
      <TopButton label="History" active={props.historyOpen} onClick={props.onHistory}>
        <History className="h-5 w-5" aria-hidden="true" />
      </TopButton>
      {props.onColor && (
        <TopButton label="Event color" active={props.colorOpen} onClick={props.onColor}>
          <Palette className="h-5 w-5" aria-hidden="true" />
        </TopButton>
      )}
      <TopButton label="Undo (⌘Z)" disabled={!props.canUndo} onClick={props.onUndo}>
        <Undo2 className="h-5 w-5" aria-hidden="true" />
      </TopButton>
      <TopButton label="Redo (⇧⌘Z)" disabled={!props.canRedo} onClick={props.onRedo}>
        <Redo2 className="h-5 w-5" aria-hidden="true" />
      </TopButton>

      <div className="mx-auto flex min-w-0 items-center gap-2 px-3">
        <span className="truncate font-semibold">{title}</span>
        {props.live ? (
          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-medium text-emerald-200">Published</span>
        ) : (
          <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[11px] font-medium text-sky-200">Draft</span>
        )}
        <SaveStatus save={save} />
      </div>

      <div className="flex items-center rounded bg-white/5 p-0.5" role="radiogroup" aria-label="Preview width">
        {DEVICES.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={device === key}
            title={label}
            aria-label={label}
            onClick={() => onDevice(key)}
            className={`grid h-8 w-9 place-items-center rounded ${device === key ? 'bg-white/20' : 'text-white/60 hover:text-white'}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </button>
        ))}
      </div>
      <a
        href={`/api/studio/preview?slug=${encodeURIComponent(slug)}`}
        target="_blank"
        rel="noopener"
        className="ml-1 flex h-9 items-center gap-1.5 rounded px-3 text-xs font-medium hover:bg-white/10"
        title={`Opens ${path} as it will look, with your saved changes`}
      >
        <ExternalLink className="h-4 w-4" aria-hidden="true" /> Preview<span className="sr-only"> (opens in new tab)</span>
      </a>
      {props.publish}
    </header>
  )
}

function TopButton({ label, onClick, disabled, active, children }: { label: string; onClick: () => void; disabled?: boolean; active?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-9 w-9 place-items-center rounded disabled:opacity-30 ${active ? 'bg-white/15' : 'hover:bg-white/10 disabled:hover:bg-transparent'}`}
    >
      {children}
    </button>
  )
}

const SAVE_TEXT: Record<SaveState['state'], string> = {
  saved: 'All changes saved',
  saving: 'Saving…',
  unsaved: 'Unsaved changes',
  error: 'Not saved, retrying',
  conflict: 'Not saved'
}

export function SaveStatus({ save }: { save: SaveState }) {
  const text = save.state === 'saved' && save.at ? `Saved ${clockTime(save.at)}` : SAVE_TEXT[save.state]
  const warn = save.state === 'error' || save.state === 'conflict'
  return (
    <span role="status" title={save.state === 'error' ? save.message : undefined} className={`flex items-center gap-1 whitespace-nowrap text-xs ${warn ? 'text-amber-300' : 'text-white/60'}`}>
      {save.state === 'saving' && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
      {text}
    </span>
  )
}
