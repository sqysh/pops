import prisma from '@/prisma/client'
import { requireStudioPage } from '@/lib/auth/guards'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { getMenuContext, getSiteMenus } from '@/lib/actions/menus/getSiteMenus'
import { pageName, pagePath } from '@/lib/utils/page.utils'
import { MenusClient, type MenuPage, type MenuVersionRow } from './MenusClient'

export const metadata = { title: 'Menus · Studio' }

/** Sign-in screens have addresses but aren't pages anyone links to from a menu. */
const NOT_IN_MENUS = new Set(['login', 'auth-error'])

/** Why a link to each address is hidden from visitors, for the bars in the editor. */
const HIDDEN_BECAUSE: Record<string, string> = {
  '/concerts': 'Hidden: the Concerts page is switched off (in Settings, or taken offline in Studio)',
  '/camp-application': 'Hidden: camp applications are switched off in Settings',
  '/bubbles-bash': 'Hidden: Bubbles Bash isn’t live'
}

export default async function StudioMenusPage() {
  await requireStudioPage()

  const [menus, { hidden, names }, versions, rows] = await Promise.all([
    getSiteMenus(),
    getMenuContext(),
    prisma.siteMenuVersion
      .findMany({
        orderBy: { createdAt: 'desc' },
        take: 40,
        select: { id: true, menuKey: true, items: true, createdBy: true, createdAt: true }
      })
      .catch(() => []),
    prisma.page
      .findMany({ where: { path: { not: null }, trashedAt: null }, select: { slug: true, path: true, title: true } })
      .catch(() => [])
  ])

  // the site's own pages, then pages made in Studio, for "Add links"
  const builtIn = new Set(PAGE_CONTENT.map((p) => p.slug))
  const pages: MenuPage[] = [
    ...PAGE_CONTENT.filter((p) => !NOT_IN_MENUS.has(p.slug)).flatMap((p) => {
      const path = pagePath(p.slug)
      return path ? [{ name: pageName(p.slug), path }] : []
    }),
    ...rows.filter((r) => !builtIn.has(r.slug)).map((r) => ({ name: r.title || pageName(r.slug), path: r.path! }))
  ].sort((a, b) => a.name.localeCompare(b.name))

  const why = Object.fromEntries(hidden.map((path) => [path, HIDDEN_BECAUSE[path] ?? 'Hidden: this page isn’t published yet']))

  return (
    <MenusClient
      header={menus.header}
      footer={menus.footer}
      saved={menus.saved}
      hidden={why}
      names={names}
      pages={pages}
      versions={versions.map(
        (v: { id: any; menuKey: string; items: any; createdBy: any; createdAt: { toISOString: () => any } }): MenuVersionRow => ({
          id: v.id,
          key: v.menuKey as MenuVersionRow['key'],
          items: v.items,
          by: v.createdBy,
          at: v.createdAt.toISOString()
        })
      )}
    />
  )
}
