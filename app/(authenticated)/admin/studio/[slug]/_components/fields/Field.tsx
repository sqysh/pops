'use client'

import { Link2 } from 'lucide-react'
import type { FieldSpec, ImageValue, LinkValue, NoteField, PriceRow, ScalarField, Variant, VideoValue } from '@/lib/studio/fields'
import { safeHref, youtubeId } from '@/lib/studio/links'
import type { RichText } from '@/lib/studio/rich-text'
import { LinkEditor } from './LinkEditor'
import { RichTextField } from './RichTextField'
import { LinesEditor, PriceRowsEditor } from './RowEditors'
import { ImageEditor, VideoEditor } from './media'
import { Counter, Hint, INPUT, LINK_PROBLEM, Label, SITE_PAGES_LIST, TEXTAREA } from './ui'

/* The settings-panel control for each kind of single field a block can declare. Lists: ListEditor. */

interface FieldProps<V = unknown> {
  /** A single field or a note. Lists are drawn by ListEditor, which uses this for each item's fields. */
  spec: ScalarField | NoteField
  value: V
  onChange: (value: V) => void
  id: string
}

/** Fields shown for this layout (a field can belong to some layouts only). */
export const shownFields = <F extends FieldSpec>(fields: readonly F[], variant: Variant) =>
  fields.filter((f) => !f.when || f.when(variant))

export function Field({ spec, value, onChange, id }: FieldProps) {
  switch (spec.kind) {
    case 'note':
      return (
        <p className="flex gap-2 border border-sky-200 bg-sky-50 px-3 py-2 text-xs leading-snug text-sky-900">
          <Link2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {spec.text}
        </p>
      )
    default:
      return <ScalarEditor spec={spec} value={value} onChange={onChange} id={id} />
  }
}

function ScalarEditor({
  spec,
  value,
  onChange,
  id
}: {
  spec: ScalarField
  value: unknown
  onChange: (v: unknown) => void
  id: string
}) {
  switch (spec.kind) {
    case 'text':
    case 'textarea': {
      const text = (value as string) ?? ''
      return (
        <div className="grid grid-cols-1 gap-1.5">
          <Label htmlFor={id} optional={spec.optional} extra={<Counter value={text} max={spec.max} />}>
            {spec.label}
          </Label>
          {spec.kind === 'textarea' ? (
            <textarea
              id={id}
              className={TEXTAREA}
              rows={3}
              value={text}
              maxLength={spec.max}
              placeholder={spec.placeholder}
              onChange={(e) => onChange(e.target.value)}
            />
          ) : (
            <input
              id={id}
              className={INPUT}
              value={text}
              maxLength={spec.max}
              placeholder={spec.placeholder}
              onChange={(e) => onChange(e.target.value)}
            />
          )}
          {spec.hint && <Hint>{spec.hint}</Hint>}
        </div>
      )
    }
    case 'rich':
      return (
        <div className="grid grid-cols-1 gap-1.5">
          <Label optional={spec.optional}>{spec.label}</Label>
          <RichTextField
            id={id}
            value={(value as RichText) ?? []}
            onChange={onChange}
            label={spec.label}
            placeholder={spec.placeholder}
          />
          {spec.hint && <Hint>{spec.hint}</Hint>}
        </div>
      )
    case 'link':
      return <LinkEditor spec={spec} value={(value as LinkValue) ?? { label: '', href: '' }} onChange={onChange} id={id} />
    case 'url': {
      const href = (value as string) ?? ''
      return (
        <div className="grid grid-cols-1 gap-1.5">
          <Label htmlFor={id} optional={spec.optional}>
            {spec.label}
          </Label>
          <input
            id={id}
            className={INPUT}
            list={SITE_PAGES_LIST}
            value={href}
            placeholder={spec.placeholder ?? '/page or https://…'}
            onChange={(e) => onChange(e.target.value.trim())}
          />
          {href && !safeHref(href) ? <Hint error>{LINK_PROBLEM}</Hint> : spec.hint && <Hint>{spec.hint}</Hint>}
        </div>
      )
    }
    case 'youtube': {
      const url = (value as string) ?? ''
      return (
        <div className="grid grid-cols-1 gap-1.5">
          <Label htmlFor={id} optional={spec.optional}>
            {spec.label}
          </Label>
          <input
            id={id}
            className={INPUT}
            value={url}
            placeholder="https://youtu.be/…"
            onChange={(e) => onChange(e.target.value.trim())}
          />
          {url && !youtubeId(url) ? (
            <Hint error>That isn’t a YouTube link. Copy it from the Share button under the video.</Hint>
          ) : (
            <Hint>Paste the link from YouTube’s Share button.</Hint>
          )}
        </div>
      )
    }
    case 'date':
    case 'time':
      return (
        <div className="grid grid-cols-1 gap-1.5">
          <Label htmlFor={id} optional={spec.optional}>
            {spec.label}
          </Label>
          <input
            id={id}
            type={spec.kind}
            className={INPUT}
            value={(value as string) ?? ''}
            onChange={(e) => onChange(e.target.value)}
          />
          {spec.hint && <Hint>{spec.hint}</Hint>}
        </div>
      )
    case 'select':
      return (
        <div className="grid grid-cols-1 gap-1.5">
          <Label htmlFor={id}>{spec.label}</Label>
          <select
            id={id}
            className={INPUT}
            value={(value as string) ?? spec.options[0][0]}
            onChange={(e) => onChange(e.target.value)}
          >
            {spec.options.map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
          {spec.hint && <Hint>{spec.hint}</Hint>}
        </div>
      )
    case 'lines':
      return <LinesEditor spec={spec} value={(value as string[]) ?? []} onChange={onChange} id={id} />
    case 'priceRows':
      return <PriceRowsEditor spec={spec} rows={(value as PriceRow[]) ?? []} onChange={onChange} id={id} />
    case 'image':
      return <ImageEditor spec={spec} value={(value as ImageValue) ?? { src: '', alt: '' }} onChange={onChange} id={id} />
    case 'video':
      return <VideoEditor spec={spec} value={(value as VideoValue) ?? { src: '', poster: '' }} onChange={onChange} id={id} />
  }
}
