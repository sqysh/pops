'use client'

import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import type { PriceRow, ScalarField } from '@/lib/studio/fields'
import { AMOUNT, Hint, ICON_BUTTON, INPUT, Label, SMALL_BUTTON, TEXTAREA } from './ui'

/* Fields made of rows: plain lines (one per line) and price lists (what it is, a note, the amount). */

export function LinesEditor({
  spec,
  value,
  onChange,
  id
}: {
  spec: Extract<ScalarField, { kind: 'lines' }>
  value: string[]
  onChange: (v: string[]) => void
  id: string
}) {
  return (
    <div className="grid grid-cols-1 gap-1.5">
      <Label htmlFor={id} optional={spec.optional} extra={<span className="text-[11px] text-neutral-400">one per line</span>}>
        {spec.label}
      </Label>
      <textarea
        id={id}
        className={TEXTAREA}
        rows={Math.min(8, Math.max(3, value.length + 1))}
        value={value.join('\n')}
        placeholder={spec.placeholder}
        onChange={(e) =>
          onChange(
            e.target.value
              .split('\n')
              .slice(0, spec.max)
              .map((line) => line.slice(0, spec.itemMax ?? 120))
          )
        }
      />
      {spec.hint && <Hint>{spec.hint}</Hint>}
    </div>
  )
}

export function PriceRowsEditor({
  spec,
  rows,
  onChange,
  id
}: {
  spec: Extract<ScalarField, { kind: 'priceRows' }>
  rows: PriceRow[]
  onChange: (v: PriceRow[]) => void
  id: string
}) {
  const set = (i: number, patch: Partial<PriceRow>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const move = (i: number, by: number) => {
    const next = [...rows]
    const [row] = next.splice(i, 1)
    next.splice(i + by, 0, row)
    onChange(next)
  }
  return (
    <div className="grid grid-cols-1 gap-1.5">
      <Label
        optional={spec.optional}
        extra={
          <span className="text-[11px] tabular-nums text-neutral-400">
            {rows.length}/{spec.max}
          </span>
        }
      >
        {spec.label}
      </Label>
      {rows.map((row, i) => (
        <div key={i} className="grid grid-cols-1 gap-1 border border-neutral-200 bg-neutral-50 p-2">
          <div className="flex gap-1">
            <input
              aria-label={`Row ${i + 1}: what it is`}
              className={INPUT}
              value={row.label}
              maxLength={60}
              placeholder="What it is"
              onChange={(e) => set(i, { label: e.target.value })}
            />
            <input
              aria-label={`Row ${i + 1}: amount`}
              className={AMOUNT}
              value={row.amount}
              maxLength={20}
              placeholder="$50"
              onChange={(e) => set(i, { amount: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-1">
            <input
              aria-label={`Row ${i + 1}: note`}
              className={INPUT}
              value={row.note}
              maxLength={120}
              placeholder="Note under it (optional)"
              onChange={(e) => set(i, { note: e.target.value })}
            />
            <button
              type="button"
              className={ICON_BUTTON}
              aria-label={`Move row ${i + 1} up`}
              disabled={i === 0}
              onClick={() => move(i, -1)}
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={ICON_BUTTON}
              aria-label={`Move row ${i + 1} down`}
              disabled={i === rows.length - 1}
              onClick={() => move(i, 1)}
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${ICON_BUTTON} hover:text-red-700`}
              aria-label={`Remove row ${i + 1}`}
              onClick={() => onChange(rows.filter((_, j) => j !== i))}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        id={id}
        className={`${SMALL_BUTTON} justify-self-start`}
        disabled={rows.length >= spec.max}
        onClick={() => onChange([...rows, { label: '', note: '', amount: '' }])}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add a row
      </button>
    </div>
  )
}
