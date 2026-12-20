import 'server-only'
import { cache } from 'react'
import prisma from '@/prisma/client'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent as bubblesBashContent } from '@/lib/constants/page-content/bubbles-bash'
import { pageContent as footerContent } from '@/lib/constants/page-content/footer'
import { pageContent as navigationContent } from '@/lib/constants/page-content/navigation'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { BUBBLES_BASH_SETTING_KEY, BUBBLES_BASH_SLUG } from '@/lib/constants/bubbles-bash.constants'
import {
  defaultFooterMenu,
  defaultHeaderMenu,
  footerMenuSchema,
  headerBreakpoint,
  headerMenuSchema,
  resolveFooter,
  resolveHeader,
  type FooterMenu,
  type HeaderMenu
} from '@/lib/studio/menus'
import { bubblesBashLive, bubblesBashStudioName } from '@/lib/utils/bubbles-bash.utils'
import { switchedPageLive } from '@/lib/utils/page-switch.utils'

export interface SavedMenu {
  revision: number
  at: string
  by: string | null
}

const contentOf = (row: { content: unknown } | null) => (Array.isArray(row?.content) ? row.content : [])

/**
 * Both menus as Studio → Menus last saved them, or, until a menu is first
 * saved, the one the site has always drawn, built from the navigation and
 * footer wording. A saved menu that no longer reads is treated as unsaved.
 */
export const getSiteMenus = cache(async () => {
  const [rows, navigation, footer] = await Promise.all([
    // before the table exists (a deploy ahead of its schema push), the site carries on with today's menus
    prisma.siteMenu.findMany({ select: { key: true, items: true, revision: true, updatedAt: true, updatedBy: true } }).catch(() => []),
    prisma.page.findUnique({ where: { slug: 'navigation' }, select: { content: true } }).catch(() => null),
    prisma.page.findUnique({ where: { slug: 'footer' }, select: { content: true } }).catch(() => null)
  ])
  const row = (key: string) => rows.find((r) => r.key === key)
  const saved = (key: string): SavedMenu | null => {
    const r = row(key)
    return r ? { revision: r.revision, at: r.updatedAt.toISOString(), by: r.updatedBy } : null
  }
  const header = headerMenuSchema.safeParse(row('header')?.items)
  const footerMenu = footerMenuSchema.safeParse(row('footer')?.items)

  return {
    header: header.success && row('header') ? (header.data as HeaderMenu) : defaultHeaderMenu(pageCopy(contentOf(navigation), navigationContent).t),
    footer: footerMenu.success && row('footer') ? (footerMenu.data as FooterMenu) : defaultFooterMenu(pageCopy(contentOf(footer), footerContent).t),
    // the revision counts even when the saved menu no longer reads, so the next save replaces it
    saved: { header: saved('header'), footer: saved('footer') }
  }
})

/**
 * What the menus need to know about the pages they link to: which aren't
 * live (their links hide), and the names that links left blank take.
 */
export const getMenuContext = cache(async () => {
  const [settings, pages, bash, concerts, camp] = await Promise.all([
    prisma.siteSetting.findMany({ where: { key: { in: ['concertsPageLive', 'campApplicationsEnabled', BUBBLES_BASH_SETTING_KEY] } } }).catch(() => []),
    prisma.page.findMany({ where: { path: { not: null } }, select: { slug: true, path: true, title: true, mode: true, publishedAt: true, trashedAt: true } }).catch(() => []),
    prisma.page
      .findUnique({ where: { slug: BUBBLES_BASH_SLUG }, select: { mode: true, published: true, title: true, trashedAt: true, content: true } })
      .catch(() => null),
    prisma.page.findUnique({ where: { slug: 'concerts' }, select: { mode: true, published: true, trashedAt: true } }).catch(() => null),
    prisma.page.findUnique({ where: { slug: 'camp-application' }, select: { mode: true, published: true, trashedAt: true } }).catch(() => null)
  ])
  const builtIn = new Set(PAGE_CONTENT.map((p) => p.slug))
  const madeInStudio = pages.filter((p) => !builtIn.has(p.slug))

  const hidden = [
    ...(switchedPageLive(settings.find((s) => s.key === 'concertsPageLive'), concerts) ? [] : ['/concerts']),
    ...(switchedPageLive(settings.find((s) => s.key === 'campApplicationsEnabled'), camp) ? [] : ['/camp-application']),
    ...(bubblesBashLive(settings.find((s) => s.key === BUBBLES_BASH_SETTING_KEY), bash) ? [] : ['/bubbles-bash']),
    // a page made in Studio shows once published, and not from the Trash
    ...madeInStudio.filter((p) => p.mode !== 'BLOCKS' || !p.publishedAt || p.trashedAt).map((p) => p.path!)
  ]

  const bashName = bubblesBashStudioName(bash) ?? (pageCopy(contentOf(bash), bubblesBashContent).t('bash_title') || 'Bubbles Bash')
  const names: Record<string, string> = Object.fromEntries([...madeInStudio.map((p) => [p.path!, p.title] as const), ['/bubbles-bash', bashName] as const])

  return { hidden, names }
})

/** The menus as visitors see them now, and the screen width the header's full menu fits from. */
export const getShownMenus = cache(async () => {
  const [{ header, footer }, { hidden, names }] = await Promise.all([getSiteMenus(), getMenuContext()])
  const shownHeader = resolveHeader(header, hidden, names)
  return {
    header: shownHeader,
    footer: resolveFooter(footer, hidden, names),
    breakpoint: headerBreakpoint(shownHeader.map((i) => i.label))
  }
})
