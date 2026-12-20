import type { Page } from '@prisma/client'

export type LivePage = Pick<Page, 'mode' | 'published' | 'trashedAt'> | null

/** Whether a page is open to visitors: published from Studio, and not in the Trash. */
export function pageLive(page: LivePage): boolean {
  return page?.mode === 'BLOCKS' && !!page.published && !page.trashedAt
}
