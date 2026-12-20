import { FooterDataParsed } from '@/types/footer.types'
import prisma from '@/prisma/client'
import { cache } from 'react'
import { PageField } from '@/types/page.types'

/** Page-content fields for a slug (empty when the row is missing). Deduped per request. */
export const getPageContentBySlug = cache(async (slug: string): Promise<PageField[]> => {
  const page = await prisma.page.findUnique({ where: { slug } }).catch(() => null)
  return Array.isArray(page?.content) ? (page.content as unknown as PageField[]) : []
})

/** The footer's wording. The menus, and which of their pages are live, come from getShownMenus (lib/actions/menus). */
export async function getLayoutData() {
  const footerPage = await prisma.page.findUnique({ where: { slug: 'footer' } }).catch(() => null)
  return { footerData: footerPage as unknown as FooterDataParsed | null }
}
