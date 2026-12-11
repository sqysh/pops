'use client'

import { useEffect, useRef, useState } from 'react'
import { Bold, Heading3, Italic, Link2, List, Pilcrow, Unlink } from 'lucide-react'
import { safeHref } from '@/lib/studio/links'
import type { RichBlock, RichText, TextRun } from '@/lib/studio/rich-text'
import { INPUT } from './ui'

/*
 * A small word-processor box for rich text. The browser edits ordinary
 * paragraphs, and every change is read back into Studio's rich-text data
 * (paragraphs, subheadings, bulleted lists; bold, italic, links). Anything
 * else the browser produces is dropped, and pasting brings in plain text only.
 */

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function runsToHtml(runs: TextRun[]) {
  return runs
    .map((run) => {
      let html = escape(run.text)
      if (run.bold) html = `<strong>${html}</strong>`
      if (run.italic) html = `<em>${html}</em>`
      if (run.href) html = `<a href="${escape(run.href)}">${html}</a>`
      return html
    })
    .join('')
}

export function toHtml(doc: RichText) {
  if (!doc.length) return '<p><br></p>'
  return doc
    .map((block) => {
      if (block.type === 'ul') return `<ul>${block.items.map((item) => `<li>${runsToHtml(item) || '<br>'}</li>`).join('')}</ul>`
      return `<${block.type}>${runsToHtml(block.runs) || '<br>'}</${block.type}>`
    })
    .join('')
}

interface Marks {
  bold?: boolean
  italic?: boolean
  href?: string
}

/** The runs of inline content, split into lines wherever the browser put a line break. */
function inlineLines(node: Node, marks: Marks = {}, lines: TextRun[][] = [[]]): TextRun[][] {
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = (child.textContent ?? '').replace(/\s+/g, ' ')
      if (text) lines.at(-1)!.push({ text, ...marks })
      continue
    }
    if (!(child instanceof HTMLElement)) continue
    const tag = child.tagName
    if (tag === 'BR') {
      lines.push([])
      continue
    }
    const weight = Number(child.style.fontWeight) || (child.style.fontWeight === 'bold' ? 700 : 0)
    const next: Marks = {
      bold: marks.bold || tag === 'B' || tag === 'STRONG' || weight >= 600 || undefined,
      italic: marks.italic || tag === 'I' || tag === 'EM' || child.style.fontStyle === 'italic' || undefined,
      href:
        marks.href ?? (tag === 'A' && safeHref(child.getAttribute('href') ?? '') ? child.getAttribute('href')!.trim() : undefined)
    }
    inlineLines(child, next, lines)
  }
  return lines
}

/** Joins neighbouring runs that look the same and trims the ends of a line. */
function tidy(runs: TextRun[]): TextRun[] {
  const out: TextRun[] = []
  for (const run of runs) {
    const prev = out.at(-1)
    const clean: TextRun = {
      text: run.text,
      ...(run.bold && { bold: true }),
      ...(run.italic && { italic: true }),
      ...(run.href && { href: run.href })
    }
    if (prev && !!prev.bold === !!clean.bold && !!prev.italic === !!clean.italic && prev.href === clean.href)
      prev.text += clean.text
    else out.push(clean)
  }
  if (out.length) {
    out[0].text = out[0].text.replace(/^\s+/, '')
    out[out.length - 1].text = out[out.length - 1].text.replace(/\s+$/, '')
  }
  return out.filter((r) => r.text)
}

const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'BLOCKQUOTE'])

export function fromDom(root: HTMLElement): RichText {
  const doc: RichBlock[] = []
  const pushParagraphs = (node: Node, type: 'p' | 'h3') => {
    for (const line of inlineLines(node)) {
      const runs = tidy(line)
      if (runs.length) doc.push({ type, runs })
    }
  }
  // reads a container's children; browsers sometimes put a list inside a paragraph
  // (Chrome's bullet button gives <p><ul>…</ul></p>), so a paragraph holding a list
  // or heading is read as a container too, not flattened into text
  const walk = (container: Node) => {
    let loose: Node[] = []
    const flushLoose = () => {
      if (!loose.length) return
      const holder = document.createElement('div')
      loose.forEach((n) => holder.appendChild(n.cloneNode(true)))
      pushParagraphs(holder, 'p')
      loose = []
    }
    for (const child of container.childNodes) {
      if (!(child instanceof HTMLElement) || !BLOCK_TAGS.has(child.tagName)) {
        loose.push(child)
        continue
      }
      flushLoose()
      if (child.tagName === 'UL' || child.tagName === 'OL') {
        const items = [...child.querySelectorAll(':scope > li')].map((li) => tidy(inlineLines(li).flat())).filter((r) => r.length)
        if (items.length) doc.push({ type: 'ul', items })
      } else if ([...child.children].some((c) => BLOCK_TAGS.has(c.tagName))) walk(child)
      else if (/^H\d$/.test(child.tagName)) pushParagraphs(child, 'h3')
      else pushParagraphs(child, 'p')
    }
    flushLoose()
  }
  walk(root)
  return doc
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

const TOOL =
  'grid h-7 w-7 place-items-center text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500'

export function RichTextField({
  id,
  value,
  onChange,
  label,
  placeholder
}: {
  id: string
  value: RichText
  onChange: (v: RichText) => void
  label: string
  placeholder?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const last = useRef<RichText>(value)
  const [linking, setLinking] = useState<{ href: string; range: Range } | null>(null)
  const [linkError, setLinkError] = useState(false)

  // draw what is stored; redraw only when it changes from outside (undo, another block), so typing keeps its place
  useEffect(() => {
    if (!box.current) return
    if (!box.current.innerHTML || !same(value, last.current)) {
      box.current.innerHTML = toHtml(value)
      last.current = value
    }
  }, [value])

  const read = () => {
    if (!box.current) return
    const next = fromDom(box.current)
    if (!same(next, last.current)) {
      last.current = next
      onChange(next)
    }
  }

  const command = (name: string, arg?: string) => {
    box.current?.focus()
    document.execCommand('defaultParagraphSeparator', false, 'p')
    document.execCommand(name, false, arg)
    read()
  }

  const startLink = () => {
    const selection = window.getSelection()
    if (!selection?.rangeCount || selection.isCollapsed || !box.current?.contains(selection.anchorNode)) {
      setLinkError(true)
      return
    }
    setLinkError(false)
    setLinking({ href: '', range: selection.getRangeAt(0).cloneRange() })
  }
  const applyLink = () => {
    if (!linking) return
    const href = linking.href.trim()
    if (!safeHref(href)) {
      setLinkError(true)
      return
    }
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(linking.range)
    command('createLink', href)
    setLinking(null)
    setLinkError(false)
  }

  return (
    <div className="border border-neutral-300 bg-white focus-within:ring-2 focus-within:ring-sky-500 focus-within:border-sky-500">
      <div
        role="toolbar"
        aria-label={`${label} formatting`}
        className="flex flex-wrap items-center gap-0.5 border-b border-neutral-200 bg-neutral-50 px-1 py-1"
      >
        <button
          type="button"
          className={TOOL}
          title="Paragraph"
          aria-label="Paragraph"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => command('formatBlock', '<p>')}
        >
          <Pilcrow className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={TOOL}
          title="Subheading"
          aria-label="Subheading"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => command('formatBlock', '<h3>')}
        >
          <Heading3 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={TOOL}
          title="Bulleted list"
          aria-label="Bulleted list"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => command('insertUnorderedList')}
        >
          <List className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="mx-1 h-4 w-px bg-neutral-300" aria-hidden="true" />
        <button
          type="button"
          className={TOOL}
          title="Bold (⌘B)"
          aria-label="Bold"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => command('bold')}
        >
          <Bold className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={TOOL}
          title="Italic (⌘I)"
          aria-label="Italic"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => command('italic')}
        >
          <Italic className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={TOOL}
          title="Link"
          aria-label="Link"
          onMouseDown={(e) => e.preventDefault()}
          onClick={startLink}
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={TOOL}
          title="Remove link"
          aria-label="Remove link"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => command('unlink')}
        >
          <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {linking && (
        <div className="flex gap-1 border-b border-neutral-200 bg-sky-50 p-1.5">
          <label htmlFor={`${id}-link`} className="sr-only">
            Link address
          </label>
          <input
            id={`${id}-link`}
            autoFocus
            className={INPUT}
            value={linking.href}
            placeholder="/page or https://…"
            onChange={(e) => setLinking({ ...linking, href: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                applyLink()
              }
              if (e.key === 'Escape') {
                e.stopPropagation()
                setLinking(null)
              }
            }}
          />
          <button
            type="button"
            className="h-9 shrink-0 bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700"
            onClick={applyLink}
          >
            Add link
          </button>
        </div>
      )}
      {linkError && (
        <p className="px-2.5 pt-1.5 text-xs text-red-700">
          {linking
            ? 'Start with / for a page on this site, or https:// for another website.'
            : 'Select the words you want to link first.'}
        </p>
      )}

      <div
        ref={box}
        id={id}
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        aria-placeholder={placeholder}
        contentEditable
        suppressContentEditableWarning
        onInput={read}
        onBlur={read}
        onPaste={(e) => {
          e.preventDefault()
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
        }}
        className="studio-rich max-h-80 min-h-28 overflow-y-auto px-2.5 py-2 text-sm leading-relaxed text-neutral-900 focus:outline-none [&_a]:text-sky-700 [&_a]:underline [&_h3]:mt-2 [&_h3]:font-semibold [&_h3]:text-base [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5"
      />
    </div>
  )
}
