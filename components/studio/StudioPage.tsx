'use client'

import { Fragment } from 'react'
import type { Block, PageDocument } from '@/lib/studio/document'
import { BLOCKS } from '@/lib/studio/registry'
import { RENDERERS } from './blocks'

/** Blocks that open a page edge to edge, before the page's main column starts. */
const OPENERS = new Set(['eventHero', 'hero', 'pageHeader'])

interface StudioPageProps {
  doc: PageDocument
  slug: string
  /** Showing the draft to an admin (Draft Mode) rather than the published page. */
  preview: boolean
}

/** A page drawn from its Studio document. */
export function StudioPage({ doc, slug, preview }: StudioPageProps) {
  const visible = doc.blocks.filter((b) => !b.hidden)

  const render = (block: Block) => {
    const Renderer = RENDERERS[block.type]
    const drawn = Renderer ? (
      <Renderer block={block} doc={doc} />
    ) : preview ? (
      <p className="mx-auto my-8 max-w-3xl border border-dashed border-white/30 px-6 py-8 text-center font-mono text-sm text-white/60">
        {BLOCKS[block.type]?.name ?? block.type} isn’t drawn yet. Visitors won’t see this block.
      </p>
    ) : null
    return block.anchor ? (
      <div key={block.id} id={block.anchor} className="scroll-mt-28">
        {drawn}
      </div>
    ) : (
      <Fragment key={block.id}>{drawn}</Fragment>
    )
  }

  const previewBar = preview && <PreviewBar slug={slug} />

  if (doc.theme === 'gala') {
    const firstInColumn = visible.findIndex((b) => !OPENERS.has(b.type))
    const openers = firstInColumn === -1 ? visible : visible.slice(0, firstInColumn)
    const column = firstInColumn === -1 ? [] : visible.slice(firstInColumn)

    return (
      <main id="main-content" className="min-h-screen bg-[#040608] text-white">
        {openers.map(render)}
        <div className="max-w-7xl mx-auto px-6 py-20">
          {column.map(render)}
        </div>
        {previewBar}
      </main>
    )
  }

  return (
    <main id="main-content">
      {visible.map(render)}
      {previewBar}
    </main>
  )
}

/** A reminder that this browser is looking at a draft, with the way back to the live page. */
function PreviewBar({ slug }: { slug: string }) {
  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-3 rounded-full border border-white/20 bg-black/85 py-2 pl-4 pr-2 font-mono text-xs text-white shadow-lg backdrop-blur">
      <span>Studio preview · draft</span>
      <a href={`/api/studio/preview?slug=${encodeURIComponent(slug)}&exit`} className="rounded-full bg-white/15 px-3 py-1 hover:bg-white/25">
        Exit preview
      </a>
    </div>
  )
}
