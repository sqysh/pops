'use client'

// the link back to Pages is a full page load, so the browser can warn about unsaved changes
/* eslint-disable @next/next/no-html-link-for-pages */

import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, EyeOff, Globe, Monitor, Redo2, Undo2, X } from 'lucide-react'
import type { Block } from '@/lib/studio/document'
import { BLOCKS } from '@/lib/studio/registry'
import { blockSummary } from '../panel/Navigator'
import { SITE_IDS } from '../protocol'
import { SaveStatus } from '../TopBar'
import type { SaveState } from '../useAutosave'

interface Props {
  slug: string
  title: string
  save: SaveState
  blocks: Block[]
  selected: string | null
  onSelect: (id: string | null) => void
  /** What's being edited, as its name, or null for the list of parts. */
  editing: string | null
  /** The selected block's settings; the site header and footer have theirs in `site`. */
  settings: ReactNode
  /** The site header's and footer's panel, kept mounted so unsaved changes wait. */
  site: ReactNode
  publish: ReactNode
  /** Banners under the top bar (a save conflict, problems before publishing). */
  banners: ReactNode
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
}

const ROW = 'flex w-full items-center gap-3 border-b border-neutral-200 bg-white px-4 py-3.5 text-left active:bg-neutral-100'

/**
 * Studio on a phone: the page's parts in order, the site header first and
 * the footer last. Tap one to change its words, photos and links, in the same
 * settings as on a computer; it saves as you go, and Publish puts it live.
 * Adding and moving blocks is left to the full editor on a computer.
 */
export function MobileEditor(props: Props) {
  const { slug, title, save, blocks, selected, onSelect, editing } = props
  const on = (id: string) => selected === id

  const row = (id: string, name: string, summary: string, icon: ReactNode, hidden = false) => (
    <li key={id}>
      <button type="button" onClick={() => onSelect(id)} aria-current={on(id) ? 'true' : undefined} className={ROW}>
        {icon}
        <span className={`min-w-0 flex-1 ${hidden ? 'opacity-50' : ''}`}>
          <span className="block truncate font-semibold text-neutral-900">{name}</span>
          {summary && <span className="block truncate text-xs text-neutral-500">{summary}</span>}
        </span>
        {hidden && <EyeOff className="h-4 w-4 shrink-0 text-amber-700" aria-label="Hidden from visitors" />}
        <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
      </button>
    </li>
  )
  const site = (part: 'header' | 'footer') =>
    row(SITE_IDS[part], `Site ${part}`, 'On every page', <Globe className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />)

  return (
    // the site's dark colour scheme would draw this light editor's fields dark
    <div className="fixed inset-0 flex flex-col bg-neutral-100 font-sans text-sm text-neutral-900 scheme-light">
      <header className="flex h-14 shrink-0 items-center gap-1 bg-neutral-900 px-2 text-white">
        {editing ? (
          <button type="button" onClick={() => onSelect(null)} aria-label="Back to the page’s parts" className="grid h-10 w-10 place-items-center rounded active:bg-white/10">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <a href="/admin/studio" aria-label="Close and go back to Pages" className="grid h-10 w-10 place-items-center rounded active:bg-white/10">
            <X className="h-5 w-5" aria-hidden="true" />
          </a>
        )}
        <div className="min-w-0 flex-1 px-1">
          <p className="truncate font-semibold">{editing ?? title}</p>
          <SaveStatus save={save} />
        </div>
        <div data-tour="publish" className="flex">
          {props.publish}
        </div>
      </header>
      {props.banners}

      <div className="min-h-0 flex-1 overflow-y-auto bg-white">
        <div hidden={!editing}>
          {props.site}
          {props.settings}
        </div>

        {!editing && (
          <div className="bg-neutral-100">
            <p className="px-4 py-3 text-xs leading-relaxed text-neutral-600">
              Tap a part of the page to change its words, photos or links. Changes save as you go; Publish puts them on the website.
            </p>
            <ul data-tour="parts" className="border-t border-neutral-200">
              {site('header')}
              {blocks.map((b) =>
                row(
                  b.id,
                  BLOCKS[b.type]?.name ?? b.type,
                  blockSummary(b),
                  <span className="h-4 w-4 shrink-0 rounded-sm border-2 border-neutral-300" aria-hidden="true" />,
                  b.hidden
                )
              )}
              {site('footer')}
            </ul>
            <p className="flex items-start gap-2 px-4 py-4 text-xs leading-relaxed text-neutral-500">
              <Monitor className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              To add blocks or move them around, open this page in Studio on a computer.
            </p>
          </div>
        )}
      </div>

      <footer className="flex shrink-0 items-center gap-1 border-t border-neutral-200 bg-white px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
        <button type="button" onClick={props.onUndo} disabled={!props.canUndo} aria-label="Undo" className="grid h-10 w-10 place-items-center rounded text-neutral-700 active:bg-neutral-100 disabled:opacity-30">
          <Undo2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={props.onRedo} disabled={!props.canRedo} aria-label="Redo" className="grid h-10 w-10 place-items-center rounded text-neutral-700 active:bg-neutral-100 disabled:opacity-30">
          <Redo2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <a
          href={`/api/studio/preview?slug=${encodeURIComponent(slug)}`}
          target="_blank"
          rel="noopener"
          data-tour="preview"
          className="ml-auto mr-16 flex h-10 items-center rounded px-4 text-sm font-medium text-sky-700 active:bg-neutral-100"
        >
          Preview<span className="sr-only"> (opens in new tab)</span>
        </a>
      </footer>
    </div>
  )
}
