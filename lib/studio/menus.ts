import { z } from 'zod'
import { safeHref } from './links.ts'

// Studio core: loaded by Next, the editor and plain `node`, so it imports only zod and relative `.ts` files.

/*
 * The site's menus as Studio → Menus stores them (SiteMenu.items): the header
 * menu, which the phone drawer also uses, and the footer's link columns. A
 * link to a page that isn't live is kept but not shown (see shownHeader and
 * shownFooter), so it comes back by itself when the page does.
 */

export interface MenuLink {
  id: string
  /** Blank uses the page's own name, as Bubbles Bash's link uses the event's. */
  label: string
  href: string
  /** Drawn in gold, as Bubbles Bash is. */
  gold: boolean
}

/** A top-level header item. With links under it, it opens a dropdown instead of a page, and has no address of its own. */
export interface HeaderItem extends MenuLink {
  children: MenuLink[]
}

export interface FooterColumn {
  id: string
  title: string
  links: MenuLink[]
}

export type HeaderMenu = HeaderItem[]
export type FooterMenu = FooterColumn[]
export type MenuKey = 'header' | 'footer'

export const MENU_LIMITS = { topLevel: 12, dropdown: 10, columns: 3, columnLinks: 8, label: 40 } as const

/* ── Checking ─────────────────────────────────────────── */

const linkSchema = z.object({
  id: z.string().min(1).max(40),
  label: z.string().trim().max(MENU_LIMITS.label),
  href: z
    .string()
    .trim()
    .max(500)
    .refine((h) => !h || safeHref(h), 'Links must start with https://, /, mailto: or tel:'),
  gold: z.boolean().default(false)
})

export const headerMenuSchema = z.array(linkSchema.extend({ children: z.array(linkSchema).max(MENU_LIMITS.dropdown).default([]) })).max(MENU_LIMITS.topLevel)

export const footerMenuSchema = z
  .array(z.object({ id: z.string().min(1).max(40), title: z.string().trim().max(MENU_LIMITS.label), links: z.array(linkSchema).max(MENU_LIMITS.columnLinks) }))
  .length(MENU_LIMITS.columns)

/** What stops a menu from being saved, in words a client can act on: a link with nowhere to go. */
export function menuProblems(key: MenuKey, items: HeaderMenu | FooterMenu): string[] {
  const problems: string[] = []
  const name = (link: MenuLink) => (link.label.trim() ? `“${link.label.trim()}”` : 'A link')
  const needsAddress = (link: MenuLink) => !link.href.trim() && problems.push(`${name(link)} has no address.`)
  if (key === 'header') {
    for (const item of items as HeaderMenu) {
      if (item.children.length) item.children.forEach(needsAddress)
      // a dropdown whose links were all taken out
      else if (!item.href.trim() && item.label.trim()) problems.push(`${name(item)} has no address and no links under it. Add some, or remove it.`)
      else needsAddress(item)
      if (!item.label.trim() && item.children.length) problems.push('A dropdown needs a name.')
    }
  } else {
    for (const column of items as FooterMenu) column.links.forEach(needsAddress)
  }
  return problems
}

/* ── Today's menus ────────────────────────────────────── */

/** Footer addresses saved before Menus that only redirect (see next.config.ts); a new menu points straight at the page. */
const REDIRECTED: Record<string, string> = { '/support': '/donate', '/connect-with-us': '/subscribe', '/subscriptions': '/concerts' }

/** An id for a link added in Menus; today's links have readable ones (see below). */
export const newMenuId = () => globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 12)

const link = (id: string, label: string, href: string, gold = false): MenuLink => ({ id, label, href, gold })
const item = (id: string, label: string, href: string, children: MenuLink[] = [], gold = false): HeaderItem => ({ ...link(id, label, href, gold), children })

/**
 * The header menu as the site drew it before Menus, from the navigation
 * wording. Links that came and went with a switch are all here; they show
 * while their page is live. Bubbles Bash takes the event's name.
 */
export function defaultHeaderMenu(t: (id: string) => string): HeaderMenu {
  return [
    item('home', t('nav_home'), '/'),
    item('concerts', t('nav_concerts'), '/concerts'),
    item('sundays', t('nav_sundays_at_neel'), '/sundays-at-neel'),
    item('bash', '', '/bubbles-bash', [], true),
    item('education', t('nav_education'), '', [
      link('performers', t('nav_education_student_performers'), '/student-performers'),
      link('scholarships', t('nav_education_student_scholarships'), '/student-scholarships'),
      link('camp', t('nav_education_camp_application'), '/camp-application')
    ]),
    item('venues', t('nav_venues'), '/venues'),
    item('about', t('nav_about'), '', [
      link('orchestra', t('nav_about_orchestra'), '/about'),
      link('robyn', t('nav_about_robyn_bell'), '/robyn-bell'),
      link('board', t('nav_about_board_members'), '/board-members'),
      link('staff', t('nav_about_staff'), '/staff'),
      link('musicians', t('nav_about_musicians'), '/musicians')
    ]),
    item('support', t('nav_support'), '', [
      link('donate', t('nav_support_donate'), '/donate'),
      link('advertise', t('nav_support_advertise'), '/advertise-with-us'),
      link('sponsorship', t('nav_support_sponsorship'), '/sponsorship-opportunities')
    ]),
    item('more', t('nav_more'), '', [
      link('contact', t('nav_more_contact'), '/contact'),
      link('subscribe', t('nav_more_subscribe'), '/subscribe'),
      link('media', t('nav_more_media'), '/media')
    ])
  ]
}

/** The footer's link columns as the site drew them before Menus, from the footer wording; Bubbles Bash ends the season column. */
export function defaultFooterMenu(t: (id: string) => string): FooterMenu {
  const links = (prefix: string, column: string) =>
    [1, 2, 3, 4]
      .map((n) => link(`${column}-${n}`, t(`${prefix}_${n}_text`), t(`${prefix}_${n}_url`)))
      .filter((l) => l.label.trim())
      .map((l) => ({ ...l, href: REDIRECTED[l.href] ?? l.href }))
  return [
    { id: 'quick', title: t('footer_quick_links_title'), links: links('footer_link', 'quick') },
    { id: 'season', title: t('footer_season_title'), links: [...links('footer_season_link', 'season'), link('season-bash', '', '/bubbles-bash', true)] },
    { id: 'involved', title: t('footer_involved_title'), links: links('footer_involved_link', 'involved') }
  ]
}

/* ── Showing ──────────────────────────────────────────── */

export const isExternalHref = (href: string) => /^https?:\/\//i.test(href)

/** The name a link shows: its own, or its page's (Bubbles Bash's event name, a Studio page's title), or else its address. */
export const linkLabel = (link: MenuLink, names: Readonly<Record<string, string>>) => link.label.trim() || names[link.href] || link.href

/** Whether a link is for the page being viewed, or a page inside it (/concerts/123). Home counts only for itself. */
export const isActiveHref = (path: string, href: string) => !!href && (href === '/' ? path === '/' : path === href || path.startsWith(href + '/'))

/** The header menu as visitors see it: links to pages that aren't live left out, and dropdowns with nothing left in them too. */
export function shownHeader(menu: HeaderMenu, hidden: readonly string[]): HeaderMenu {
  const shows = (l: MenuLink) => !hidden.includes(l.href)
  return menu
    .map((i) => ({ ...i, children: i.children.filter(shows) }))
    .filter((i, n) => (menu[n].children.length ? i.children.length > 0 : shows(i)))
}

export function shownFooter(menu: FooterMenu, hidden: readonly string[]): FooterMenu {
  return menu.map((c) => ({ ...c, links: c.links.filter((l) => !hidden.includes(l.href)) }))
}

/** A link as the site draws it: its name worked out, and whether it leads off the site. */
export interface ShownLink {
  label: string
  href: string
  gold: boolean
  external: boolean
}
export interface ShownHeaderItem extends ShownLink {
  children: ShownLink[]
}
export interface ShownFooterColumn {
  title: string
  links: ShownLink[]
}

const toShown = (l: MenuLink, names: Readonly<Record<string, string>>): ShownLink => ({
  label: linkLabel(l, names),
  href: l.href,
  gold: l.gold,
  external: isExternalHref(l.href)
})

export const resolveHeader = (menu: HeaderMenu, hidden: readonly string[], names: Readonly<Record<string, string>>): ShownHeaderItem[] =>
  shownHeader(menu, hidden).map((i) => ({ ...toShown(i, names), children: i.children.map((c) => toShown(c, names)) }))

export const resolveFooter = (menu: FooterMenu, hidden: readonly string[], names: Readonly<Record<string, string>>): ShownFooterColumn[] =>
  shownFooter(menu, hidden).map((c) => ({ title: c.title, links: c.links.map((l) => toShown(l, names)) }))

/* ── Fitting the header ───────────────────────────────── */

/**
 * The screen widths the header can switch to its full menu at, narrowest
 * first: Tailwind breakpoints from globals.css, matched by HEADER_BREAKPOINT
 * in components/layout/Header.tsx.
 */
export const MENU_BREAKPOINTS = [1315, 1400, 1590, 1690, 2300] as const
export type MenuBreakpoint = (typeof MENU_BREAKPOINTS)[number] | 'never'

// Measured from the header at 1600px: each letter of a menu link (Changa, 14px, 0.2em apart), in
// pixels with its spacing; the links sit GAP apart, and everything else in the row (logo, buttons with
// the staff slot, padding and the row's own gaps) takes FIXED. Today's menu is 923px wide, so it needs
// 1307px and shows from 1315px.
const LETTERS: Record<string, number> = {
  A: 10.5, B: 10.9, C: 9.6, D: 11.5, E: 10, F: 9.1, G: 10.8, H: 11.8, I: 6.7, J: 7.7, K: 10.5, L: 8.8, M: 13.9,
  N: 12.1, O: 11.7, P: 10.2, Q: 11.6, R: 10.9, S: 10.1, T: 9.2, U: 11.7, V: 10.1, W: 14, X: 10.2, Y: 9.7, Z: 10.4,
  '0': 11.5, '1': 8.9, '2': 10.5, '3': 9.8, '4': 10.8, '5': 10.2, '6': 10.7, '7': 9.3, '8': 10.9, '9': 10.7,
  '@': 14.2, '&': 11, '-': 7.7, '–': 10.3, '’': 6, "'": 6, '.': 6, ',': 6, ' ': 6.3
}
const OTHER = 11
const GAP = 20
const FIXED = 384

/** About how wide the row of top-level links is, in pixels. */
export function headerMenuWidth(labels: readonly string[]) {
  const text = labels.reduce((sum, label) => sum + [...label.toUpperCase()].reduce((w, ch) => w + (LETTERS[ch] ?? OTHER), 0), 0)
  return Math.round(text + GAP * Math.max(labels.length - 1, 0))
}

/** The narrowest screen that fits the full header menu, or "never" when only the menu button can hold it. */
export function headerBreakpoint(labels: readonly string[]): MenuBreakpoint {
  const needed = headerMenuWidth(labels) + FIXED
  return MENU_BREAKPOINTS.find((b) => b >= needed) ?? 'never'
}
