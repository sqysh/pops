'use client'

import { TONES, type Tone } from '../tones'

/* Labels and read-only values shown inside a drawer. */

export const FieldLabel = ({ children }: { children: React.ReactNode }) => (
  <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">{children}</span>
)

/** A labelled, read-only block of content: a submitted message, a sent reply. */
export const ReadonlyBlock = ({
  label,
  meta,
  tone = 'neutral',
  children
}: {
  label: string
  meta?: React.ReactNode
  tone?: Tone
  children: React.ReactNode
}) => (
  <div className="flex flex-col gap-2">
    <div className="flex items-center justify-between gap-3">
      <FieldLabel>{label}</FieldLabel>
      {meta && <span className="text-neutral-500 tabular-nums">{meta}</span>}
    </div>
    <div className={`px-3 py-3 border ${TONES[tone].panel}`}>
      <p className="text-neutral-900 leading-relaxed whitespace-pre-wrap">{children}</p>
    </div>
  </div>
)

/** Two-column label and value, for the metadata header of a drawer. */
export const MetaField = ({
  label,
  align = 'left',
  children
}: {
  label: string
  align?: 'left' | 'right'
  children: React.ReactNode
}) => (
  <div className={`flex flex-col gap-1 min-w-0 ${align === 'right' ? 'items-end shrink-0' : ''}`}>
    <FieldLabel>{label}</FieldLabel>
    {children}
  </div>
)

/** A label above its value, for the stacked detail rows inside a section. */
export const DetailField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-0.5 min-w-0">
    <FieldLabel>{label}</FieldLabel>
    <span className="text-neutral-900">{children}</span>
  </div>
)

export const CharCount = ({ value, max, warnAt }: { value: number; max: number; warnAt?: number }) => (
  <span className={`tabular-nums ${value > (warnAt ?? max * 0.9) ? 'text-amber-700' : 'text-neutral-500'}`}>
    {value} / {max}
  </span>
)
