import { z } from 'zod'
import { publicUrlProblem } from '../page-content/url.ts'
import { accentColors, eventPalette } from './accent.ts'
import { decorSchema, HERO_TYPES } from './decor.ts'
import type { Decor } from './decor.ts'
import { contentSchema, hasContent, imageSchema } from './fields.ts'
import type { FieldSpec, ListField, ScalarField, Variant } from './fields.ts'
import { BLOCKS, THEMES } from './registry.ts'
import type { ThemeKey } from './registry.ts'
import { richIsEmpty } from './rich-text.ts'
import type { RichText } from './rich-text.ts'
import type { BlockDef } from './define.ts'

/*
 * A page document is what Studio stores in Page.draft and Page.published:
 *
 *   { version, theme, accent, seo, blocks: [{ id, type, anchor, hidden, variant, decor, content }] }
 *
 * `parseDocument` checks the shape (used on every save), `publishProblems`
 * checks that a draft is finished (used before publishing), and
 * `readDocument` turns whatever is stored into something the page can render.
 */

export const DOCUMENT_VERSION = 1
const MAX_BLOCKS = 80

export interface Block {
  id: string
  type: string
  /** Section name so buttons can jump to this block (`#support`); blank when nothing links here. */
  anchor: string
  hidden: boolean
  variant: Variant
  decor: Decor
  content: Record<string, unknown>
}
export interface PageDocument {
  version: typeof DOCUMENT_VERSION
  theme: ThemeKey
  accent: string | null
  seo: { title: string; description: string; image: { src: string; alt: string } | null }
  blocks: Block[]
}

const ID = z.string().regex(/^[\w-]{1,40}$/)
const ANCHOR = z.union([z.literal(''), z.string().regex(/^[a-z][a-z0-9-]{0,39}$/, 'Section names use lowercase letters, numbers and dashes')])

const variantSchema = (def: BlockDef) =>
  z.object(Object.fromEntries(def.variants.map((g) => [g.key, z.enum(g.options.map(([v]) => v) as [string, ...string[]]).default(g.options[0][0])])))

const blockSchemas = new Map(
  Object.values(BLOCKS).map((def) => [
    def.type,
    z.object({
      id: ID,
      type: z.literal(def.type),
      anchor: ANCHOR.default(''),
      hidden: z.boolean().default(false),
      variant: variantSchema(def).prefault({}),
      decor: decorSchema.prefault({}),
      content: contentSchema(def.fields).prefault({})
    })
  ])
)

const blockSchema = z.custom<unknown>().transform((value, ctx) => {
  const type = (value as { type?: unknown })?.type
  const schema = typeof type === 'string' ? blockSchemas.get(type) : undefined
  if (!schema) {
    ctx.addIssue({ code: 'custom', message: `Unknown block type ${JSON.stringify(type)}` })
    return z.NEVER
  }
  const parsed = schema.safeParse(value)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) ctx.addIssue({ code: 'custom', message: issue.message, path: issue.path as PropertyKey[] })
    return z.NEVER
  }
  return parsed.data as Block
})

const seoSchema = z.object({
  title: z.string().trim().max(70).default(''),
  description: z.string().trim().max(170).default(''),
  image: imageSchema.nullable().default(null)
})

export const documentSchema = z
  .object({
    version: z.literal(DOCUMENT_VERSION),
    theme: z.enum(Object.keys(THEMES) as [ThemeKey, ...ThemeKey[]]).default('pops'),
    accent: z.string().regex(/^#[0-9a-f]{6}$/i).nullable().default(null),
    seo: seoSchema.prefault({}),
    blocks: z.array(blockSchema).max(MAX_BLOCKS)
  })
  .superRefine((doc, ctx) => {
    const ids = new Set<string>()
    const anchors = new Set<string>()
    doc.blocks.forEach((raw, i) => {
      const b = raw as Block
      if (ids.has(b.id)) ctx.addIssue({ code: 'custom', message: `Two blocks share the id "${b.id}"`, path: ['blocks', i, 'id'] })
      ids.add(b.id)
      if (b.anchor && anchors.has(b.anchor)) ctx.addIssue({ code: 'custom', message: `Two blocks share the section name "${b.anchor}"`, path: ['blocks', i, 'anchor'] })
      if (b.anchor) anchors.add(b.anchor)
    })
  })

export type ParseResult = { ok: true; doc: PageDocument } | { ok: false; issues: string[] }

/** Checks a whole document's shape. Every save goes through this. */
export function parseDocument(input: unknown): ParseResult {
  const parsed = documentSchema.safeParse(input)
  if (parsed.success) return { ok: true, doc: parsed.data as PageDocument }
  return { ok: false, issues: parsed.error.issues.map((i) => `${i.path.join('.') || 'document'}: ${i.message}`) }
}

/**
 * Block types Studio has retired on purpose. Saved pages may still hold them;
 * they are left out without a warning, since nothing was lost by mistake.
 * Events: event pages are made in Studio now, and its list only showed the admin's Events.
 */
const RETIRED_TYPES = new Set(['events'])

/** A stored block that couldn't be read: its type (perhaps one Studio no longer has) and id. */
export interface DroppedBlock {
  type: string
  id: string
}

/**
 * What the public page renders. A stored document should always be valid, but
 * if one block is not (a block type was renamed, a field tightened), that block
 * is left out instead of taking the page down with it.
 */
export function readDocument(input: unknown): { doc: PageDocument | null; dropped: DroppedBlock[] } {
  const whole = parseDocument(input)
  if (whole.ok) return { doc: whole.doc, dropped: [] }
  if (!input || typeof input !== 'object') return { doc: null, dropped: [] }

  const raw = input as { blocks?: unknown }
  const kept: unknown[] = []
  const dropped: DroppedBlock[] = []
  for (const block of Array.isArray(raw.blocks) ? raw.blocks : []) {
    if (RETIRED_TYPES.has(String((block as { type?: unknown })?.type))) continue
    const one = blockSchema.safeParse(block)
    if (one.success) kept.push(one.data)
    else dropped.push({ type: String((block as { type?: unknown })?.type ?? 'unknown'), id: String((block as { id?: unknown })?.id ?? '') })
  }
  const rest = parseDocument({ ...raw, version: DOCUMENT_VERSION, blocks: kept })
  return rest.ok ? { doc: rest.doc, dropped } : { doc: null, dropped }
}

/** The value with every object's keys in one order, so the same page compares equal however it was built. */
const sorted = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(sorted)
    : value && typeof value === 'object'
      ? Object.fromEntries(Object.keys(value).sort().map((k) => [k, sorted((value as Record<string, unknown>)[k])]))
      : value

/** Whether two documents are the same page, field for field: the draft and what is live, say. */
export const sameDocument = (a: PageDocument | null, b: PageDocument | null) => !!a && !!b && JSON.stringify(sorted(a)) === JSON.stringify(sorted(b))

/* ── Creating ─────────────────────────────────────────── */

export const newId = () => globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 12)

const listItem = (fields: readonly FieldSpec[]) => ({ id: newId(), ...contentSchema(fields).parse({}) })

/** A block with every field at its default and lists started with their minimum number of items. */
export function newBlock(type: string, variant: Variant = {}): Block {
  const def = BLOCKS[type]
  if (!def) throw new Error(`Unknown block type "${type}"`)
  const content = contentSchema(def.fields).parse({}) as Record<string, unknown>
  for (const f of def.fields) if (f.kind === 'list' && f.min > 0) content[f.key] = Array.from({ length: f.min }, () => listItem(f.itemFields))
  for (const [key, value] of Object.entries(def.starter ?? {})) {
    const f = def.fields.find((field) => field.key === key)
    content[key] =
      f?.kind === 'list' && Array.isArray(value) ? value.map((item) => ({ ...listItem(f.itemFields), ...(item as object) })) : structuredClone(value)
  }
  const decor = decorSchema.parse({})
  if ((HERO_TYPES as readonly string[]).includes(type) && type !== 'pageHeader') decor.scrollCue = { label: 'Scroll down' }
  return blockSchemas.get(type)!.parse({ id: newId(), type, variant, decor, content }) as Block
}

export const newListItem = (type: string, listKey: string) => {
  const f = BLOCKS[type]?.fields.find((x) => x.key === listKey)
  if (!f || f.kind !== 'list') throw new Error(`"${listKey}" is not a list on "${type}"`)
  return listItem(f.itemFields)
}

export const emptyDocument = (theme: ThemeKey = 'pops'): PageDocument => ({
  version: DOCUMENT_VERSION,
  theme,
  accent: null,
  seo: { title: '', description: '', image: null },
  blocks: []
})

/* ── Publishing ───────────────────────────────────────── */

export interface Problem {
  blockId: string | null
  message: string
  /** `note` is information only and never blocks a publish. */
  severity: 'error' | 'note'
}

const shown = (f: { when?: (v: Variant) => boolean }, variant: Variant) => !f.when || f.when(variant)

function blank(f: ScalarField, value: unknown) {
  switch (f.kind) {
    case 'rich':
      return richIsEmpty((value as RichText) ?? [])
    case 'link':
      return !(value as { label?: string })?.label?.trim() || !(value as { href?: string })?.href?.trim()
    case 'image':
    case 'video':
      return !(value as { src?: string })?.src?.trim()
    case 'lines':
      return !(value as string[])?.some((l) => l.trim())
    case 'priceRows':
      return !(value as unknown[])?.length
    default:
      return !String(value ?? '').trim()
  }
}

/**
 * Everything that stops a draft from going live, in words a client can act on:
 * required fields left blank, lists below their minimum, links to the CueBox
 * admin, and a page color that had to be adjusted (reported, not blocking).
 * Hidden blocks are skipped; they are not on the page.
 */
export function publishProblems(doc: PageDocument): Problem[] {
  const problems: Problem[] = []
  const say = (blockId: string | null, message: string, severity: Problem['severity'] = 'error') => problems.push({ blockId, message, severity })

  if (!doc.blocks.some((b) => !b.hidden)) say(null, 'Add at least one visible block before publishing.')

  for (const b of doc.blocks) {
    if (b.hidden) continue
    const def = BLOCKS[b.type]
    const where = def.name

    const checkLink = (label: string, href: unknown) => {
      if (typeof href === 'string' && publicUrlProblem(href) === 'admin-link') say(b.id, `${where}: “${label}” links to the CueBox admin, which visitors can’t open. Use the public ticket link.`)
    }

    const checkFields = (fields: readonly FieldSpec[], values: Record<string, unknown>, prefix: string) => {
      for (const f of fields) {
        if (f.kind === 'note' || !shown(f, b.variant)) continue
        const value = values[f.key]
        if (f.kind === 'list') {
          const list = f as ListField
          const items = (value as Record<string, unknown>[]) ?? []
          // an item with nothing in it isn't drawn on the page (see withoutEmptyItems), so it isn't counted or checked
          const filled = (item: Record<string, unknown>) => hasContent(list.itemFields, item)
          if (items.filter(filled).length < list.min) say(b.id, `${where}: add at least ${list.min} ${list.itemLabel.toLowerCase()}${list.min === 1 ? '' : 's'}.`)
          items.forEach((item, i) => filled(item) && checkFields(list.itemFields, item, `${list.itemLabel} ${i + 1} `))
          continue
        }
        if (!f.optional && blank(f, value)) say(b.id, `${where}: ${prefix}${f.label.toLowerCase()} is empty.`)
        if (f.kind === 'link') checkLink(f.label, (value as { href?: string })?.href)
        if (f.kind === 'url') checkLink(f.label, value)
      }
    }
    checkFields(def.fields, b.content, '')
  }

  const adjusted = doc.theme === 'gala' ? eventPalette(doc.accent).adjusted : !!doc.accent && accentColors(doc.accent, THEMES[doc.theme].background).adjusted
  if (adjusted) {
    say(null, 'The page color was lightened or darkened slightly so buttons and text stay readable.', 'note')
  }
  return problems
}

export const blockingProblems = (doc: PageDocument) => publishProblems(doc).filter((p) => p.severity === 'error')
