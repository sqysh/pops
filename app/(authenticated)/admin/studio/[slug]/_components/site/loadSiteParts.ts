import 'server-only'
import prisma from '@/prisma/client'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { getMenuContext, getSiteMenus, type SavedMenu } from '@/lib/actions/menus/getSiteMenus'
import { getWordingPages } from '@/lib/actions/page/getWordingPages'
import type { FooterMenu, HeaderMenu, MenuKey } from '@/lib/studio/menus'
import { pageName, pagePath } from '@/lib/utils/page.utils'
import type { EditorPage } from './SiteWording'

/** A page that can go in a menu. */
export interface MenuPage {
  name: string
  path: string
}

export interface MenuVersionRow {
  id: string
  key: MenuKey
  items: unknown
  by: string | null
  at: string
}

/** The site header and footer as the editor's panel edits them: their links, earlier versions, and the wording around the links. */
export interface SiteParts {
  header: HeaderMenu
  footer: FooterMenu
  saved: { header: SavedMenu | null; footer: SavedMenu | null }
  /** Why each hidden link's page isn't live, by address. */
  hidden: Record<string, string>
  /** The names links left unnamed take, by address. */
  names: Record<string, string>
  pages: MenuPage[]
  versions: MenuVersionRow[]
  wording: { header: EditorPage; footer: EditorPage }
}

/** The header's and footer's link sections, edited as links, so they stay out of their wording. */
const HEADER_LINKS = ['Main Menu', 'Education Menu', 'About Menu', 'Support Menu', 'More Menu']
const FOOTER_LINKS = ['Quick Links', 'Season Links', 'Get Involved Links']

/** Sign-in screens have addresses but aren't pages anyone links to from a menu. */
const NOT_IN_MENUS = new Set(['login', 'auth-error'])

/** Why a link to each address is hidden from visitors, for the bars in the editor. */
const HIDDEN_BECAUSE: Record<string, string> = {
  '/concerts': 'Hidden: the Concerts page is taken offline',
  '/camp-application': 'Hidden: the camp application page isn’t live',
  '/bubbles-bash': 'Hidden: Bubbles Bash isn’t live'
}

export async function loadSiteParts(): Promise<SiteParts> {
  const [menus, { hidden, names }, versions, rows, [header, footer]] = await Promise.all([
    getSiteMenus(),
    getMenuContext(),
    prisma.siteMenuVersion
      .findMany({ orderBy: { createdAt: 'desc' }, take: 40, select: { id: true, menuKey: true, items: true, createdBy: true, createdAt: true } })
      .catch(() => []),
    prisma.page.findMany({ where: { path: { not: null }, trashedAt: null }, select: { slug: true, path: true, title: true } }).catch(() => []),
    getWordingPages([
      { slug: 'navigation', name: 'Site header', show: (section) => !HEADER_LINKS.includes(section) },
      { slug: 'footer', name: 'Site footer', show: (section) => !FOOTER_LINKS.includes(section) }
    ])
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

  return {
    header: menus.header,
    footer: menus.footer,
    saved: menus.saved,
    hidden: Object.fromEntries(hidden.map((path) => [path, HIDDEN_BECAUSE[path] ?? 'Hidden: this page isn’t published yet'])),
    names,
    pages,
    versions: versions.map((v) => ({ id: v.id, key: v.menuKey as MenuKey, items: v.items, by: v.createdBy, at: v.createdAt.toISOString() })),
    wording: { header, footer }
  }
}
