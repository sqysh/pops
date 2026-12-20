import type { Page, SiteSetting } from '@prisma/client'

export type SwitchedPage = Pick<Page, 'mode' | 'published' | 'trashedAt'> | null

/**
 * Whether a page that comes and goes (Bubbles Bash, Concerts) is open to
 * visitors. Once it's in Studio, Publish and Take offline decide; until then,
 * its switch in Settings does.
 */
export function switchedPageLive(setting: Pick<SiteSetting, 'value'> | null | undefined, page: SwitchedPage): boolean {
  return page?.mode === 'BLOCKS' ? !!page.published && !page.trashedAt : !!setting?.value
}
