import { safeHref } from '@/lib/studio/links'
import type { RichBlock, RichText, TextRun } from '@/lib/studio/rich-text'

/*
 * Converting between Studio's rich-text data and the editor's document (Tiptap's
 * JSON, a tree of paragraphs, headings and lists holding text with marks).
 * Both are data, never HTML. Anything the editor holds that Studio doesn't
 * store (empty paragraphs, an unsafe link) is dropped on the way back.
 */

interface PMMark {
  type: string
  attrs?: Record<string, unknown>
}
export interface PMNode {
  type: string
  attrs?: Record<string, unknown>
  content?: PMNode[]
  text?: string
  marks?: PMMark[]
}

const textNode = (run: TextRun): PMNode => {
  const marks: PMMark[] = []
  if (run.bold) marks.push({ type: 'bold' })
  if (run.italic) marks.push({ type: 'italic' })
  if (run.href) marks.push({ type: 'link', attrs: { href: run.href } })
  return { type: 'text', text: run.text, ...(marks.length && { marks }) }
}

// the editor refuses empty text nodes, so empty runs are left out
const inline = (runs: TextRun[]) => {
  const content = runs.filter((r) => r.text).map(textNode)
  return content.length ? { content } : {}
}

/** Studio's rich text as the editor's document. */
export function toDoc(rich: RichText): PMNode {
  const content = rich.map((block): PMNode => {
    if (block.type === 'h3') return { type: 'heading', attrs: { level: 3 }, ...inline(block.runs) }
    if (block.type === 'ul')
      return { type: 'bulletList', content: block.items.map((runs) => ({ type: 'listItem', content: [{ type: 'paragraph', ...inline(runs) }] })) }
    return { type: 'paragraph', ...inline(block.runs) }
  })
  return { type: 'doc', content: content.length ? content : [{ type: 'paragraph' }] }
}

const runOf = (node: PMNode): TextRun => {
  const run: TextRun = { text: node.text ?? '' }
  for (const mark of node.marks ?? []) {
    if (mark.type === 'bold') run.bold = true
    if (mark.type === 'italic') run.italic = true
    const href = typeof mark.attrs?.href === 'string' ? mark.attrs.href.trim() : ''
    if (mark.type === 'link' && safeHref(href)) run.href = href
  }
  return run
}

/** Joins neighbouring runs that look the same and trims the ends of a line. */
function tidy(runs: TextRun[]): TextRun[] {
  const out: TextRun[] = []
  for (const run of runs) {
    const prev = out.at(-1)
    if (prev && !!prev.bold === !!run.bold && !!prev.italic === !!run.italic && prev.href === run.href) prev.text += run.text
    else out.push({ ...run })
  }
  if (out.length) {
    out[0].text = out[0].text.replace(/^\s+/, '')
    out[out.length - 1].text = out[out.length - 1].text.replace(/\s+$/, '')
  }
  return out.filter((r) => r.text)
}

/** Text and line breaks inside a paragraph, heading or list item; a hard break starts a new line. */
function lines(node: PMNode): TextRun[][] {
  const out: TextRun[][] = [[]]
  const walk = (n: PMNode) => {
    if (n.type === 'text') out.at(-1)!.push(runOf(n))
    else if (n.type === 'hardBreak') out.push([])
    else n.content?.forEach(walk)
  }
  node.content?.forEach(walk)
  return out
}

/** The editor's document as Studio's rich text. */
export function fromDoc(doc: PMNode): RichText {
  const out: RichBlock[] = []
  for (const node of doc.content ?? []) {
    if (node.type === 'bulletList' || node.type === 'orderedList') {
      const items = (node.content ?? []).map((item) => tidy(lines(item).flat())).filter((r) => r.length)
      if (items.length) out.push({ type: 'ul', items })
      continue
    }
    const type = node.type === 'heading' ? 'h3' : 'p'
    for (const line of lines(node)) {
      const runs = tidy(line)
      if (runs.length) out.push({ type, runs })
    }
  }
  return out
}

/** The same text and formatting, whatever order the stored keys are in (the database sorts them). */
const canonical = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(canonical)
    : value && typeof value === 'object'
      ? Object.fromEntries(
          Object.keys(value)
            .sort()
            .map((k) => [k, canonical((value as Record<string, unknown>)[k])])
        )
      : value
export const same = (a: RichText, b: RichText) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b))
