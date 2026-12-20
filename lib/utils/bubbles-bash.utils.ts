import type { Page, SiteSetting } from '@prisma/client'
import { readDocument } from '@/lib/studio/document'
import { switchedPageLive } from './page-switch.utils'

type BashPage = Pick<Page, 'mode' | 'published' | 'title' | 'trashedAt'> | null

/**
 * Whether Bubbles Bash is open to visitors. Once its page is in Studio, Publish
 * and Take offline decide; until then, its switch in Settings does.
 */
export function bubblesBashLive(setting: Pick<SiteSetting, 'value'> | null | undefined, page: BashPage): boolean {
  return switchedPageLive(setting, page)
}

/** The event's name as its live Studio page's header gives it, for the menu and footer; null while the page isn't in Studio. */
export function bubblesBashStudioName(page: BashPage): string | null {
  if (page?.mode !== 'BLOCKS' || !page.published) return null
  const hero = readDocument(page.published).doc?.blocks.find((b) => b.type === 'eventHero' && !b.hidden)
  const title = hero?.content.title
  return (typeof title === 'string' && title.trim()) || page.title || null
}
