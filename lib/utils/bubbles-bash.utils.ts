import type { Page } from '@prisma/client'
import { readDocument } from '@/lib/studio/document'

type BashPage = Pick<Page, 'mode' | 'published' | 'title' | 'trashedAt'> | null

/** The event's name as its live Studio page's header gives it, for the menu and footer; null while the page isn't in Studio. */
export function bubblesBashStudioName(page: BashPage): string | null {
  if (page?.mode !== 'BLOCKS' || !page.published) return null
  const hero = readDocument(page.published).doc?.blocks.find((b) => b.type === 'eventHero' && !b.hidden)
  const title = hero?.content.title
  return (typeof title === 'string' && title.trim()) || page.title || null
}
