'use client'

import { useState } from 'react'
import { Copy, Eye, EyeOff, Trash2 } from 'lucide-react'
import type { Block } from '@/lib/studio/document'
import { BLOCKS, type ThemeKey } from '@/lib/studio/registry'
import { ContentTab } from './ContentTab'
import { EffectsTab } from './EffectsTab'
import { LayoutTab } from './LayoutTab'

/** A change to one block; `group` names the field, so typing in it undoes a word at a time. */
export type ChangeBlock = (change: (block: Block) => Block, group: string) => void

type Tab = 'content' | 'layout' | 'effects'
const TABS: [Tab, string][] = [
  ['content', 'Content'],
  ['layout', 'Layout'],
  ['effects', 'Effects']
]

interface Props {
  block: Block
  theme: ThemeKey
  /** Section names used by other blocks on the page. */
  takenAnchors: string[]
  onChange: ChangeBlock
  onDuplicate: () => void
  onToggleHidden: () => void
  onDelete: () => void
}

/** The settings for the selected block, in Elementor's tabs. There is no Style tab: the theme decides how things look. */
export function BlockSettings({ block, theme, takenAnchors, onChange, onDuplicate, onToggleHidden, onDelete }: Props) {
  const [tab, setTab] = useState<Tab>('content')
  const def = BLOCKS[block.type]

  return (
    <div className="flex min-h-full flex-col">
      <div
        className="sticky top-0 z-10 grid grid-cols-3 border-b border-neutral-200 bg-white"
        role="tablist"
        aria-label={`${def.name} settings`}
      >
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`studio-tab-${key}`}
            aria-selected={tab === key}
            aria-controls="studio-tab-panel"
            onClick={() => setTab(key)}
            className={`h-10 border-b-2 text-xs font-semibold uppercase tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${
              tab === key ? 'border-sky-500 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        id="studio-tab-panel"
        role="tabpanel"
        aria-labelledby={`studio-tab-${tab}`}
        className="grid grid-cols-1 flex-1 content-start gap-5 p-4"
      >
        {block.hidden && (
          <p className="flex items-start gap-2 border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <EyeOff className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Hidden from visitors. It stays on the page in Studio so you can show it again.
          </p>
        )}
        {tab === 'content' && <ContentTab block={block} onChange={onChange} />}
        {tab === 'layout' && <LayoutTab block={block} theme={theme} takenAnchors={takenAnchors} onChange={onChange} />}
        {tab === 'effects' && <EffectsTab block={block} onChange={onChange} />}
      </div>

      <div className="sticky bottom-0 grid grid-cols-3 gap-1 border-t border-neutral-200 bg-white p-2">
        <button
          type="button"
          onClick={onDuplicate}
          className="flex h-9 items-center justify-center gap-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
        >
          <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Duplicate
        </button>
        <button
          type="button"
          onClick={onToggleHidden}
          className="flex h-9 items-center justify-center gap-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
        >
          {block.hidden ? (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {block.hidden ? 'Show' : 'Hide'}
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex h-9 items-center justify-center gap-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
        </button>
      </div>
    </div>
  )
}
