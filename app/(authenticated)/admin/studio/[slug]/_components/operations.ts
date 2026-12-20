import { newBlock, newId, type Block, type PageDocument } from '@/lib/studio/document'
import { fitToTheme } from '@/components/studio/blocks'

/* Changes the editor makes to a page. Each returns a new document; nothing is changed in place. */

const withBlocks = (doc: PageDocument, blocks: Block[]): PageDocument => ({ ...doc, blocks })

export function insertBlock(doc: PageDocument, type: string, index: number) {
  const block = fitToTheme(newBlock(type), doc.theme)
  const blocks = [...doc.blocks]
  blocks.splice(Math.max(0, Math.min(index, blocks.length)), 0, block)
  return { doc: withBlocks(doc, blocks), id: block.id }
}

export function updateBlock(doc: PageDocument, id: string, change: (block: Block) => Block) {
  return withBlocks(
    doc,
    doc.blocks.map((b) => (b.id === id ? change(b) : b))
  )
}

/** Moves a block so it ends up at `to` in the list as it is before the move. */
export function moveBlock(doc: PageDocument, id: string, to: number) {
  const from = doc.blocks.findIndex((b) => b.id === id)
  if (from === -1) return doc
  const blocks = [...doc.blocks]
  const [block] = blocks.splice(from, 1)
  blocks.splice(to > from ? to - 1 : to, 0, block)
  return withBlocks(doc, blocks)
}

export function nudgeBlock(doc: PageDocument, id: string, by: -1 | 1) {
  const from = doc.blocks.findIndex((b) => b.id === id)
  const to = from + by
  if (from === -1 || to < 0 || to >= doc.blocks.length) return doc
  return moveBlock(doc, id, by === 1 ? to + 1 : to)
}

/** A copy right after the original, with new ids throughout. The section name stays with the original. */
export function duplicateBlock(doc: PageDocument, id: string) {
  const index = doc.blocks.findIndex((b) => b.id === id)
  if (index === -1) return { doc, id: null }
  const copy = renewIds(structuredClone(doc.blocks[index]))
  copy.anchor = ''
  const blocks = [...doc.blocks]
  blocks.splice(index + 1, 0, copy)
  return { doc: withBlocks(doc, blocks), id: copy.id }
}

export const removeBlock = (doc: PageDocument, id: string) =>
  withBlocks(
    doc,
    doc.blocks.filter((b) => b.id !== id)
  )

export const toggleHidden = (doc: PageDocument, id: string) => updateBlock(doc, id, (b) => ({ ...b, hidden: !b.hidden }))

function renewIds(block: Block): Block {
  const content = Object.fromEntries(
    Object.entries(block.content).map(([key, value]) => [
      key,
      Array.isArray(value) && value.every((item) => item && typeof item === 'object' && 'id' in item)
        ? value.map((item) => ({ ...item, id: newId() }))
        : value
    ])
  )
  return { ...block, id: newId(), content }
}
