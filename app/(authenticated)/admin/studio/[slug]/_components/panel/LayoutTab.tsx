'use client'

import { useState } from 'react'
import { optionDrawn } from '@/components/studio/blocks'
import type { Block } from '@/lib/studio/document'
import { BLOCKS, type ThemeKey } from '@/lib/studio/registry'
import type { ChangeBlock } from './BlockSettings'
import { Hint, INPUT, Label } from '../fields/ui'

const ANCHOR = /^[a-z][a-z0-9-]{0,39}$/

/** The block's layout choices (only those drawn for the page's theme), and its section name for in-page links. */
export function LayoutTab({
  block,
  theme,
  takenAnchors,
  onChange
}: {
  block: Block
  theme: ThemeKey
  takenAnchors: string[]
  onChange: ChangeBlock
}) {
  const def = BLOCKS[block.type]
  const [anchor, setAnchor] = useState(block.anchor)
  const anchorProblem =
    anchor && !ANCHOR.test(anchor)
      ? 'Use lowercase letters, numbers and dashes, starting with a letter.'
      : takenAnchors.includes(anchor)
        ? 'Another block on this page already uses that name.'
        : null

  return (
    <>
      {!def.variants.length && <Hint>This block has one layout.</Hint>}
      {def.variants.map((group) => (
        <fieldset key={group.key} className="grid grid-cols-1 gap-1.5">
          <legend className="mb-1.5 text-xs font-semibold text-neutral-700">{group.label}</legend>
          <div className="grid grid-cols-2 gap-1.5">
            {group.options.map(([value, label]) => {
              const unavailable = !optionDrawn(block.type, theme, group.key, value)
              const checked = block.variant[group.key] === value
              return (
                <label
                  key={value}
                  title={unavailable ? 'Not available yet' : undefined}
                  className={`flex min-h-10 items-center justify-center border px-2 py-1.5 text-center text-xs font-medium has-focus-visible:ring-2 has-focus-visible:ring-sky-500 ${
                    checked ? 'border-sky-500 bg-sky-50 text-sky-900' : 'border-neutral-300 bg-white text-neutral-700'
                  } ${unavailable ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-sky-400'}`}
                >
                  <input
                    type="radio"
                    className="sr-only"
                    name={`${block.id}-${group.key}`}
                    value={value}
                    checked={checked}
                    disabled={unavailable}
                    onChange={() =>
                      onChange((b) => ({ ...b, variant: { ...b.variant, [group.key]: value } }), `${block.id}:variant`)
                    }
                  />
                  <span>
                    {label}
                    {unavailable && <span className="block text-[10px] font-normal">not available yet</span>}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
      ))}

      <div className="grid grid-cols-1 gap-1.5 border-t border-neutral-200 pt-4">
        <Label htmlFor={`studio-${block.id}-anchor`} optional>
          Section name
        </Label>
        <input
          id={`studio-${block.id}-anchor`}
          className={INPUT}
          value={anchor}
          maxLength={40}
          placeholder="support"
          onChange={(e) => {
            const next = e.target.value.toLowerCase().replace(/\s+/g, '-')
            setAnchor(next)
            if (!next || (ANCHOR.test(next) && !takenAnchors.includes(next)))
              onChange((b) => ({ ...b, anchor: next }), `${block.id}:anchor`)
          }}
        />
        {anchorProblem ? (
          <Hint error>{anchorProblem}</Hint>
        ) : (
          <Hint>Lets a button jump straight here: link it to {anchor ? `#${anchor}` : '#name'}.</Hint>
        )}
      </div>
    </>
  )
}
