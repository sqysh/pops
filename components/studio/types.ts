import type { Block, PageDocument } from '@/lib/studio/document'
import type { LiveData } from '@/lib/studio/live'

/** What every block renderer receives: its own block, the page it sits on (for the theme), and the admin data live blocks show. */
export interface BlockProps {
  block: Block
  doc: PageDocument
  live?: LiveData
}

export const isExternal = (href: string) => /^https?:\/\//i.test(href)
