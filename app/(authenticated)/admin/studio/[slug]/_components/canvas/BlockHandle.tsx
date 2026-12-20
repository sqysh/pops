'use client'

import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Trash2 } from 'lucide-react'
import type { Block } from '@/lib/studio/document'
import { BLOCKS } from '@/lib/studio/registry'
import type { BlockAction } from '../protocol'

const ACTIONS: { action: BlockAction; label: (b: Block) => string; Icon: (b: Block) => typeof Copy }[] = [
  { action: 'up', label: () => 'Move up', Icon: () => ArrowUp },
  { action: 'down', label: () => 'Move down', Icon: () => ArrowDown },
  { action: 'duplicate', label: () => 'Duplicate', Icon: () => Copy },
  {
    action: 'hide',
    label: (b) => (b.hidden ? 'Show to visitors' : 'Hide from visitors'),
    Icon: (b) => (b.hidden ? Eye : EyeOff)
  },
  { action: 'delete', label: () => 'Delete', Icon: () => Trash2 }
]

/** The tab on the top edge of a block, like Elementor's section handle. */
export function BlockHandle({
  block,
  first,
  last,
  onAction
}: {
  block: Block
  first: boolean
  last: boolean
  onAction: (a: BlockAction) => void
}) {
  return (
    <div className="flex items-center rounded-b-md bg-sky-500 text-white shadow-lg">
      <span className="px-2.5 text-[11px] font-semibold whitespace-nowrap">{BLOCKS[block.type]?.name ?? block.type}</span>
      {ACTIONS.map(({ action, label, Icon }) => {
        const disabled = (action === 'up' && first) || (action === 'down' && last)
        const Glyph = Icon(block)
        return (
          <button
            key={action}
            type="button"
            title={label(block)}
            aria-label={label(block)}
            disabled={disabled}
            onClick={() => onAction(action)}
            className="grid h-7 w-7 place-items-center hover:bg-sky-600 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Glyph className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
