import { z } from 'zod'
import { safeHref, safeSrc, youtubeId } from './links.ts'
import { richIsEmpty, richTextSchema } from './rich-text.ts'
import type { RichText } from './rich-text.ts'

/*
 * A block declares its fields once. The same declaration drives the editor's
 * settings panel, the validation schema (`contentSchema`) and the TypeScript
 * type of the block's content (`ContentOf`).
 */

export type Variant = Record<string, string>

export interface LinkValue {
  label: string
  href: string
}
export interface ImageValue {
  src: string
  alt: string
}
export interface VideoValue {
  src: string
  poster: string
}
/** A line in a price list: what it is, an optional note under it, and the amount. */
export interface PriceRow {
  label: string
  note: string
  amount: string
}

interface Base<K extends string> {
  key: string
  kind: K
  label: string
  placeholder?: string
  hint?: string
  /** Blank is allowed when publishing; otherwise a blank field blocks the publish. */
  optional?: boolean
  /** Shown (and required) only for some layouts, e.g. a photo field when the layout has a photo. */
  when?: (variant: Variant) => boolean
  /** Kept for the client's records only: taken out before a page reaches visitors (withoutPrivate). */
  private?: boolean
}

export type ScalarField =
  | (Base<'text' | 'textarea'> & { max: number })
  | Base<'rich'>
  | Base<'link'>
  | (Base<'image'> & { library?: 'photos' | 'logos'; altLabel?: string })
  | Base<'video'>
  | Base<'date'>
  | Base<'time'>
  | (Base<'select'> & { options: readonly (readonly [string, string])[] })
  | (Base<'lines'> & { max: number; itemMax?: number })
  | (Base<'priceRows'> & { max: number })
  | Base<'url'>
  | Base<'youtube'>

export type ListField = Base<'list'> & {
  itemLabel: string
  min: number
  max: number
  itemFields: readonly ScalarField[]
  /** Kept in date or time order on the page, so the editor hides move up and down. */
  sorted?: boolean
  library?: 'photos' | 'logos'
  note?: string
}

/** Text shown in the settings panel only; stores nothing. */
export type NoteField = Base<'note'> & { text: string }

export type FieldSpec = ScalarField | ListField | NoteField

type ValueOf<F> = F extends { kind: 'text' | 'textarea' | 'date' | 'time' | 'url' | 'youtube' }
  ? string
  : F extends { kind: 'select'; options: readonly (readonly [infer V, string])[] }
    ? V
    : F extends { kind: 'rich' }
      ? RichText
      : F extends { kind: 'link' }
        ? LinkValue
        : F extends { kind: 'image' }
          ? ImageValue
          : F extends { kind: 'video' }
            ? VideoValue
            : F extends { kind: 'lines' }
              ? string[]
              : F extends { kind: 'priceRows' }
                ? PriceRow[]
                : F extends { kind: 'list'; itemFields: infer I extends readonly FieldSpec[] }
                  ? Array<{ id: string } & ContentOf<I>>
                  : never

/** The content type of a block, worked out from its field declarations. */
export type ContentOf<Fs extends readonly FieldSpec[]> = {
  [F in Fs[number] as F extends { kind: 'note' } ? never : F['key']]: ValueOf<F>
}

const blankOr = (check: (v: string) => boolean, message: string, max = 500) =>
  z.string().trim().max(max).refine((v) => !v || check(v), message)

export const linkSchema = z.object({
  label: z.string().trim().max(40).default(''),
  href: blankOr(safeHref, 'Links must start with https://, /, mailto: or tel:').default('')
})
export const imageSchema = z.object({
  src: blankOr(safeSrc, 'Images must be uploaded files or site images', 2000).default(''),
  alt: z.string().trim().max(200).default('')
})
export const videoSchema = z.object({
  src: blankOr(safeSrc, 'Videos must be uploaded files or site videos', 2000).default(''),
  poster: blankOr(safeSrc, 'The video still must be an uploaded file', 2000).default('')
})

const ID = z.string().regex(/^[\w-]{1,40}$/)

function scalarSchema(f: ScalarField): z.ZodType {
  switch (f.kind) {
    case 'text':
    case 'textarea':
      return z.string().max(f.max).default('')
    case 'rich':
      return richTextSchema.default([])
    case 'link':
      return linkSchema.prefault({})
    case 'image':
      return imageSchema.prefault({})
    case 'video':
      return videoSchema.prefault({})
    case 'date':
      return z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).default('')
    case 'time':
      return z.union([z.literal(''), z.string().regex(/^\d{2}:\d{2}$/)]).default('')
    case 'select': {
      const values = f.options.map(([v]) => v) as [string, ...string[]]
      return z.enum(values).default(values[0])
    }
    case 'lines':
      return z.array(z.string().max(f.itemMax ?? 120)).max(f.max).default([])
    case 'priceRows':
      return z
        .array(z.object({ label: z.string().trim().max(60).default(''), note: z.string().trim().max(120).default(''), amount: z.string().trim().max(20).default('') }))
        .max(f.max)
        .default([])
    case 'url':
      return blankOr(safeHref, 'Links must start with https://, /, mailto: or tel:').default('')
    case 'youtube':
      return blankOr((v) => !!youtubeId(v), 'That isn’t a YouTube link').default('')
  }
}

function shapeOf(fields: readonly FieldSpec[]) {
  const shape: Record<string, z.ZodType> = {}
  for (const f of fields) {
    if (f.kind === 'note') continue
    if (f.kind === 'list') {
      const item = z.object({ id: ID, ...shapeOf(f.itemFields) })
      shape[f.key] = z.array(item).max(f.max).default([])
    } else shape[f.key] = scalarSchema(f)
  }
  return shape
}

/**
 * The stored shape of a block's content. Missing fields fill in with their
 * defaults, so adding a field to a block never breaks pages saved before it.
 * Whether required fields are filled in is a publish check (see `publishProblems`),
 * not a shape check, so a half-finished draft always saves.
 */
export const contentSchema = (fields: readonly FieldSpec[]) => z.object(shapeOf(fields))

/**
 * Whether anything has been filled in: words, a photo or video, a link, a
 * list item with something in it. Choices that always have a value (a
 * dropdown, a card's color) don't count, so a block just added reads as empty.
 */
export function hasContent(fields: readonly FieldSpec[], content: Record<string, unknown>): boolean {
  return fields.some((f) => {
    const v = content[f.key]
    switch (f.kind) {
      case 'note':
      case 'select':
        return false
      case 'rich':
        return Array.isArray(v) && !richIsEmpty(v as RichText)
      case 'link':
        return !!((v as LinkValue | undefined)?.label.trim() || (v as LinkValue | undefined)?.href.trim())
      case 'image':
      case 'video':
        return !!(v as { src?: string } | undefined)?.src?.trim()
      case 'lines':
        return Array.isArray(v) && v.some((line) => typeof line === 'string' && line.trim())
      case 'priceRows':
        return Array.isArray(v) && (v as PriceRow[]).some((r) => (r.label + r.note + r.amount).trim())
      case 'list':
        return Array.isArray(v) && v.some((item) => hasContent(f.itemFields, item as Record<string, unknown>))
      default:
        return typeof v === 'string' && !!v.trim()
    }
  })
}

/**
 * The content with list items nobody filled in left out, so a card added and
 * never written isn't drawn as an empty box on the page. The editor keeps them,
 * so they can still be found and filled in.
 */
/** The content without its private fields, at the top level and in list items: what may be sent to a visitor's browser. */
export function withoutPrivate(fields: readonly FieldSpec[], content: Record<string, unknown>): Record<string, unknown> {
  const kept = { ...content }
  for (const f of fields) {
    if ('private' in f && f.private) delete kept[f.key]
    else if (f.kind === 'list' && Array.isArray(kept[f.key]))
      kept[f.key] = (kept[f.key] as Record<string, unknown>[]).map((item) => withoutPrivate(f.itemFields, item))
  }
  return kept
}

export function withoutEmptyItems(fields: readonly FieldSpec[], content: Record<string, unknown>): Record<string, unknown> {
  let kept = content
  for (const f of fields) {
    const items = content[f.key]
    if (f.kind !== 'list' || !Array.isArray(items)) continue
    const filled = items.filter((item) => hasContent(f.itemFields, item as Record<string, unknown>))
    if (filled.length !== items.length) kept = { ...kept, [f.key]: filled }
  }
  return kept
}
