'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import { Bold, Heading3, Italic, Link2, List, Pilcrow, Unlink } from 'lucide-react'
import { safeHref } from '@/lib/studio/links'
import type { RichText } from '@/lib/studio/rich-text'
import { fromDoc, same, toDoc, type PMNode } from './richTextDoc'
import { RICH_TEXT_EXTENSIONS } from './richTextExtensions'
import { INPUT } from './ui'

/*
 * A small word-processor box for rich text, built on Tiptap (which does the
 * editing itself rather than through the browser's deprecated commands). It
 * allows exactly Studio's rich-text format; every change is read back into
 * Studio's data, and pasted text keeps only what that format allows.
 */

const TOOL =
  'grid h-7 w-7 place-items-center text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900 aria-pressed:bg-neutral-300 aria-pressed:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500'

const LINK_PROBLEM = 'Start with / for a page on this site, or https:// for another website.'

interface Props {
  id: string
  value: RichText
  onChange: (v: RichText) => void
  label: string
  placeholder?: string
  /** Grows with the text, for a whole article; otherwise it scrolls past a few paragraphs, to fit a block's panel. */
  long?: boolean
}

export function RichTextField({ id, value, onChange, label, placeholder, long }: Props) {
  // the last value this box wrote or was given, so outside changes (undo, another block) can be told from typing
  const last = useRef<RichText>(value)
  const [linking, setLinking] = useState<string | null>(null)
  const [linkError, setLinkError] = useState<string | null>(null)

  const editor = useEditor({
    extensions: RICH_TEXT_EXTENSIONS,
    content: toDoc(value),
    // drawn only in the browser, so the server render and the first browser render match
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
        ...(placeholder && { 'aria-placeholder': placeholder }),
        class:
          (long ? 'min-h-96 ' : 'max-h-80 min-h-28 overflow-y-auto ') +
          'px-2.5 py-2 text-sm leading-relaxed text-neutral-900 focus:outline-none [&_a]:text-sky-700 [&_a]:underline [&_h3]:mt-2 [&_h3]:font-semibold [&_h3]:text-base [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5'
      }
    },
    onUpdate: ({ editor }) => {
      const next = fromDoc(editor.getJSON() as PMNode)
      if (!same(next, last.current)) {
        last.current = next
        onChange(next)
      }
    }
  })

  // redraw only when the value changes from outside, so typing keeps its place
  useEffect(() => {
    if (!editor || same(value, last.current)) return
    last.current = value
    editor.commands.setContent(toDoc(value), { emitUpdate: false })
  }, [editor, value])

  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      heading: !!e?.isActive('heading', { level: 3 }),
      list: !!e?.isActive('bulletList'),
      bold: !!e?.isActive('bold'),
      italic: !!e?.isActive('italic'),
      link: !!e?.isActive('link')
    })
  })

  const run = (change: (chain: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => {
    if (editor) change(editor.chain().focus()).run()
  }

  const startLink = () => {
    if (!editor) return
    if (editor.state.selection.empty && !editor.isActive('link')) {
      setLinkError('Select the words you want to link first.')
      return
    }
    setLinkError(null)
    setLinking((editor.getAttributes('link').href as string | undefined) ?? '')
  }
  const applyLink = () => {
    const href = (linking ?? '').trim()
    if (!safeHref(href)) {
      setLinkError(LINK_PROBLEM)
      return
    }
    run((c) => c.extendMarkRange('link').setLink({ href }))
    setLinking(null)
    setLinkError(null)
  }

  return (
    <div className="border border-neutral-300 bg-white focus-within:ring-2 focus-within:ring-sky-500 focus-within:border-sky-500">
      <div role="toolbar" aria-label={`${label} formatting`} className="flex flex-wrap items-center gap-0.5 border-b border-neutral-200 bg-neutral-50 px-1 py-1">
        <Tool label="Paragraph" onClick={() => run((c) => c.setParagraph())}>
          <Pilcrow className="h-3.5 w-3.5" aria-hidden="true" />
        </Tool>
        <Tool label="Subheading" pressed={active?.heading} onClick={() => run((c) => c.toggleHeading({ level: 3 }))}>
          <Heading3 className="h-3.5 w-3.5" aria-hidden="true" />
        </Tool>
        <Tool label="Bulleted list" pressed={active?.list} onClick={() => run((c) => c.toggleBulletList())}>
          <List className="h-3.5 w-3.5" aria-hidden="true" />
        </Tool>
        <span className="mx-1 h-4 w-px bg-neutral-300" aria-hidden="true" />
        <Tool label="Bold (⌘B)" pressed={active?.bold} onClick={() => run((c) => c.toggleBold())}>
          <Bold className="h-3.5 w-3.5" aria-hidden="true" />
        </Tool>
        <Tool label="Italic (⌘I)" pressed={active?.italic} onClick={() => run((c) => c.toggleItalic())}>
          <Italic className="h-3.5 w-3.5" aria-hidden="true" />
        </Tool>
        <Tool label="Link" pressed={active?.link} onClick={startLink}>
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
        </Tool>
        <Tool label="Remove link" onClick={() => run((c) => c.extendMarkRange('link').unsetLink())}>
          <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
        </Tool>
      </div>

      {linking !== null && (
        <div className="flex gap-1 border-b border-neutral-200 bg-sky-50 p-1.5">
          <label htmlFor={`${id}-link`} className="sr-only">
            Link address
          </label>
          <input
            id={`${id}-link`}
            autoFocus
            className={INPUT}
            value={linking}
            placeholder="/page or https://…"
            onChange={(e) => setLinking(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                applyLink()
              }
              if (e.key === 'Escape') {
                e.stopPropagation()
                setLinking(null)
                setLinkError(null)
              }
            }}
          />
          <button type="button" className="h-9 shrink-0 bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700" onClick={applyLink}>
            {active?.link ? 'Update link' : 'Add link'}
          </button>
        </div>
      )}
      {linkError && <p className="px-2.5 pt-1.5 text-xs text-red-700">{linkError}</p>}

      <EditorContent editor={editor} />
    </div>
  )
}

/** A toolbar button. Pressing it keeps the text selection, so formatting applies to what was selected. */
function Tool({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      className={TOOL}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
