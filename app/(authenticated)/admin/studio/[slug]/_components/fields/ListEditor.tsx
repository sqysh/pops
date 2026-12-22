'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react'
import { contentSchema, type ListField, type Variant } from '@/lib/studio/fields'
import { newId } from '@/lib/studio/document'
import { Field, shownFields } from './Field'
import { Hint, ICON_BUTTON, Label, SMALL_BUTTON } from './ui'

/* A list of repeating items (fund cards, sponsorship levels, …): open one to edit it, reorder, add and remove. */

export type ListItem = { id: string } & Record<string, unknown>

const summary = (item: ListItem, i: number, noun: string) => {
  const text = ['title', 'name', 'label', 'question', 'heading', 'caption', 'time']
    .map((k) => item[k])
    .find((v) => typeof v === 'string' && v.trim()) as string | undefined
  // a list of links is told apart by each button's words
  const link = (item.link as { label?: string } | undefined)?.label?.trim()
  // and a list of logos or photos by each one's description, like the sponsor's name
  const image = (item.image as { alt?: string } | undefined)?.alt?.trim()
  return text ?? (link || image || `${noun} ${i + 1}`)
}

export function ListEditor({
  spec,
  items,
  onChange,
  id,
  variant
}: {
  spec: ListField
  items: ListItem[]
  onChange: (v: unknown) => void
  id: string
  variant: Variant
}) {
  const [open, setOpen] = useState<string | null>(null)
  const set = (i: number, key: string, value: unknown) => onChange(items.map((it, j) => (j === i ? { ...it, [key]: value } : it)))
  const move = (i: number, by: number) => {
    const next = [...items]
    const [it] = next.splice(i, 1)
    next.splice(i + by, 0, it)
    onChange(next)
  }
  const add = () => {
    const item = { id: newId(), ...(contentSchema(spec.itemFields).parse({}) as Record<string, unknown>) }
    onChange([...items, item])
    setOpen(item.id)
  }
  const noun = spec.itemLabel

  return (
    <div className="grid grid-cols-1 gap-1.5">
      <Label
        extra={
          <span className="text-[11px] tabular-nums text-neutral-400">
            {items.length}/{spec.max}
          </span>
        }
      >
        {spec.label}
      </Label>
      {spec.note && <Hint>{spec.note}</Hint>}
      <ol className="grid grid-cols-1 gap-1">
        {items.map((item, i) => {
          const expanded = open === item.id
          return (
            <li key={item.id} className="border border-neutral-200 bg-white">
              <div className="flex items-center">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? null : item.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-left text-sm text-neutral-900 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform ${expanded ? '' : '-rotate-90'}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{summary(item, i, noun)}</span>
                </button>
                {!spec.sorted && (
                  <>
                    <button
                      type="button"
                      className={ICON_BUTTON}
                      aria-label={`Move ${noun.toLowerCase()} ${i + 1} up`}
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={ICON_BUTTON}
                      aria-label={`Move ${noun.toLowerCase()} ${i + 1} down`}
                      disabled={i === items.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className={`${ICON_BUTTON} mr-1 hover:text-red-700`}
                  aria-label={`Remove ${noun.toLowerCase()} ${i + 1}`}
                  disabled={items.length <= spec.min}
                  onClick={() => onChange(items.filter((_, j) => j !== i))}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              {expanded && (
                <div className="grid grid-cols-1 gap-4 border-t border-neutral-200 bg-neutral-50 p-3">
                  {shownFields(spec.itemFields, variant).map((sub) => (
                    <Field
                      key={sub.key}
                      spec={sub.kind === 'image' ? { ...sub, library: sub.library ?? spec.library } : sub}
                      id={`${id}-${item.id}-${sub.key}`}
                      value={item[sub.key]}
                      onChange={(v) => set(i, sub.key, v)}
                    />
                  ))}
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <button
        type="button"
        id={id}
        className={`${SMALL_BUTTON} justify-self-start`}
        disabled={items.length >= spec.max}
        onClick={add}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add {noun.toLowerCase()}
      </button>
    </div>
  )
}
