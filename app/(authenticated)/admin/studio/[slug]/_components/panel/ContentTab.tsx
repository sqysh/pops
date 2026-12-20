'use client'

import { Lock } from 'lucide-react'
import type { Block } from '@/lib/studio/document'
import { BLOCKS } from '@/lib/studio/registry'
import type { ChangeBlock } from './BlockSettings'
import { Field, shownFields } from '../fields/Field'
import { ListEditor, type ListItem } from '../fields/ListEditor'
import { Hint } from '../fields/ui'

/** The block's words, photos, links and lists. */
export function ContentTab({ block, onChange }: { block: Block; onChange: ChangeBlock }) {
  const def = BLOCKS[block.type]
  const fields = shownFields(def.fields, block.variant)
  if (!fields.length) return <Hint>Nothing to fill in for this block.</Hint>
  return (
    <>
      {fields.map((spec) => {
        const id = `studio-${block.id}-${spec.key}`
        const set = (value: unknown) =>
          onChange((b) => ({ ...b, content: { ...b.content, [spec.key]: value } }), `${block.id}:${spec.key}`)
        return spec.kind === 'list' ? (
          <ListEditor
            key={spec.key}
            spec={spec}
            items={(block.content[spec.key] as ListItem[]) ?? []}
            onChange={set}
            id={id}
            variant={block.variant}
          />
        ) : (
          <Field key={spec.key} spec={spec} id={id} value={block.content[spec.key]} onChange={set} />
        )
      })}
      <p className="flex gap-2 border-t border-neutral-200 pt-4 text-xs leading-snug text-neutral-500">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Fonts, colors and spacing come from the site’s design, so the block stays on-brand whatever you type.
      </p>
    </>
  )
}
