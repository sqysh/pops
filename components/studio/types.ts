import type { Block, PageDocument } from '@/lib/studio/document'

/** What every block renderer receives: its own block and the page it sits on (for the theme). */
export interface BlockProps {
  block: Block
  doc: PageDocument
}

export const isExternal = (href: string) => /^https?:\/\//i.test(href)
