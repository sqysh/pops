'use client'

import { useEffect, useState, type ReactNode } from 'react'
import type { Block, PageDocument } from '@/lib/studio/document'
import type { LiveData } from '@/lib/studio/live'
import { StudioPage } from '@/components/studio/StudioPage'
import { hasContent } from '@/lib/studio/fields'
import { BLOCKS } from '@/lib/studio/registry'
import { BlockHandle } from '../_components/canvas/BlockHandle'
import { EmptyBlockHint } from '../_components/canvas/EmptyBlockHint'
import { CanvasOverlay } from '../_components/canvas/CanvasOverlay'
import { BLOCK_ATTR, blockEl } from '../_components/canvas/canvasDom'
import { receive, send, type ToCanvas } from '../_components/protocol'
import { useCanvasEvents } from '../_components/canvas/useCanvasEvents'

/**
 * The page inside the Studio editor, drawn in an iframe so phone and tablet
 * widths are real. The editor sends the document; this draws it, outlines the
 * block under the pointer and the selected one, and reports clicks, block
 * actions and drops back. Links don't navigate here.
 */
export function StudioCanvasClient({ slug, live }: { slug: string; live: LiveData }) {
  const [doc, setDoc] = useState<PageDocument | null>(null)
  const [readOnly, setReadOnly] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [drop, setDrop] = useState<number | null>(null)
  const toEditor = (message: Parameters<typeof send>[1]) => send(window.parent, message)

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const message = receive<ToCanvas>(event)
      if (!message) return
      if (message.kind === 'doc') {
        setDoc(message.doc)
        setReadOnly(!!message.readOnly)
      }
      if (message.kind === 'dragEnd') setDrop(null)
      if (message.kind === 'select') {
        setSelected(message.id)
        if (message.scroll && message.id) {
          // after the document with this block has been drawn
          requestAnimationFrame(() => {
            const el = blockEl(message.id)
            if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: 'smooth' })
          })
        }
      }
    }
    window.addEventListener('message', onMessage)
    send(window.parent, { kind: 'ready' })
    // the page is edited from the panel, so selecting its words would only leave stray highlights
    document.body.style.userSelect = 'none'
    return () => {
      window.removeEventListener('message', onMessage)
      document.body.style.userSelect = ''
    }
  }, [])

  useCanvasEvents({
    onSelect: (id) => {
      setSelected(id)
      send(window.parent, { kind: 'select', id })
    },
    onHover: setHover,
    onDropAt: setDrop
  })

  if (!doc) return <main className="min-h-screen bg-black" aria-busy="true" />
  // without the editing wrappers there are no blocks to select, so clicks do nothing
  if (readOnly) return <StudioPage doc={doc} slug={slug} preview={false} live={live} />

  const wrap = (block: Block, drawn: ReactNode) => {
    const def = BLOCKS[block.type]
    // only blocks with something they need filled in; a block made only of choices, or of fields that can stay blank (a form's wording), is never "empty"
    const fillable = !!def?.fields.some((f) => f.kind !== 'select' && f.kind !== 'note' && !f.optional)
    // a block showing admin data (news, a team) has something to show even with nothing typed
    const live = !!def?.live && block.variant.source !== 'typed'
    const empty = fillable && !live && !hasContent(def.fields, block.content)
    return (
      // h-full lets a panel beside another stretch to the row's height, as on the page; elsewhere it has no effect
      <div
        {...{ [BLOCK_ATTR]: block.id }}
        // a block that draws nothing (a list with nothing in it right now) still needs something to click;
        // an empty block has the fill-it-in hint there instead, so the two never sit on top of each other
        data-nothing={`${def?.name ?? 'This block'} has nothing to show on the page right now.`}
        className={`h-full ${
          empty
            ? 'relative min-h-40'
            : 'has-[>div:empty]:flex has-[>div:empty]:min-h-24 has-[>div:empty]:items-center has-[>div:empty]:justify-center has-[>div:empty]:border has-[>div:empty]:border-dashed has-[>div:empty]:border-white/25 has-[>div:empty]:font-mono has-[>div:empty]:text-xs has-[>div:empty]:text-white/60 has-[>div:empty]:before:content-[attr(data-nothing)]'
        }`}
        style={block.hidden ? { opacity: 0.35 } : undefined}
      >
        {drawn}
        {empty && <EmptyBlockHint name={def.name} selected={selected === block.id} />}
      </div>
    )
  }

  const active = hover ?? selected
  const activeBlock = doc.blocks.find((b) => b.id === active) ?? null
  const index = activeBlock ? doc.blocks.indexOf(activeBlock) : -1

  return (
    <>
      <StudioPage doc={doc} slug={slug} preview={false} edit={wrap} live={live} />
      <CanvasOverlay
        hover={hover !== selected ? hover : null}
        selected={selected}
        drop={drop}
        count={doc.blocks.length}
        handle={
          activeBlock && (
            <BlockHandle
              block={activeBlock}
              first={index === 0}
              last={index === doc.blocks.length - 1}
              onAction={(action) => toEditor({ kind: 'action', action, id: activeBlock.id })}
            />
          )
        }
        handleFor={activeBlock?.id ?? null}
        hidden={doc.blocks.filter((b) => b.hidden).map((b) => b.id)}
      />
    </>
  )
}
