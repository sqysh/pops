import { z } from 'zod'
import { safeHref } from './links.ts'

/*
 * Rich text is stored as data, never as HTML: paragraphs, subheadings and
 * bulleted lists made of text runs that may be bold, italic or a link. The
 * public site renders it with React, so nothing a client types or pastes can
 * become markup on the page.
 */

export interface TextRun {
  text: string
  bold?: boolean
  italic?: boolean
  href?: string
}
export type RichBlock = { type: 'p'; runs: TextRun[] } | { type: 'h3'; runs: TextRun[] } | { type: 'ul'; items: TextRun[][] }
export type RichText = RichBlock[]

const runSchema = z.object({
  text: z.string().max(4000),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  href: z.string().max(500).refine(safeHref, 'Links must start with https://, /, mailto: or tel:').optional()
})
const runsSchema = z.array(runSchema).max(200)

export const richTextSchema = z
  .array(
    z.discriminatedUnion('type', [
      z.object({ type: z.literal('p'), runs: runsSchema }),
      z.object({ type: z.literal('h3'), runs: runsSchema }),
      z.object({ type: z.literal('ul'), items: z.array(runsSchema).max(50) })
    ])
  )
  .max(100)

/** One paragraph per string; the shape most of today's page content is stored in. */
export const richFromParagraphs = (paragraphs: readonly string[]): RichText =>
  paragraphs.map((p) => p.trim()).filter(Boolean).map((text) => ({ type: 'p' as const, runs: [{ text }] }))

/** One bulleted list, an item per string; how team bios were written before Studio (items between | marks). */
export const richListFromParts = (parts: readonly string[]): RichText => {
  const items = parts.map((p) => p.trim()).filter(Boolean)
  return items.length ? [{ type: 'ul' as const, items: items.map((text) => [{ text }]) }] : []
}

export const richPlainText = (doc: RichText) =>
  doc
    .map((b) => (b.type === 'ul' ? b.items.map((runs) => runs.map((r) => r.text).join('')).join('\n') : b.runs.map((r) => r.text).join('')))
    .join('\n\n')

export const richIsEmpty = (doc: RichText) => !richPlainText(doc).trim()
