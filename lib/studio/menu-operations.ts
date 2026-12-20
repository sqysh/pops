import { MENU_LIMITS, newMenuId } from './menus.ts'
import type { FooterMenu, HeaderItem, HeaderMenu, MenuLink } from './menus.ts'

// Studio core: loaded by Next, the editor and plain `node`, so it imports only relative `.ts` files.

/*
 * The changes Studio makes to the menus, as pure functions: each takes a menu and
 * returns a new one, leaving the old one as it was (for Undo and for telling
 * whether anything changed).
 */

export type LinkPatch = Partial<Pick<MenuLink, 'label' | 'href' | 'gold'>>

export const blankLink = (label: string, href: string): MenuLink => ({ id: newMenuId(), label, href, gold: false })

/* ── The header: a top row, some of it dropdowns of links ── */

/** Where a header link sits: its dropdown's id (null on the top row) and its place there. */
export interface HeaderPlace {
  parent: string | null
  index: number
}

export function findHeaderLink(menu: HeaderMenu, id: string): { link: MenuLink | HeaderItem; place: HeaderPlace } | null {
  const top = menu.findIndex((i) => i.id === id)
  if (top >= 0) return { link: menu[top], place: { parent: null, index: top } }
  for (const item of menu) {
    const index = item.children.findIndex((c) => c.id === id)
    if (index >= 0) return { link: item.children[index], place: { parent: item.id, index } }
  }
  return null
}

export const updateHeaderLink = (menu: HeaderMenu, id: string, patch: LinkPatch): HeaderMenu =>
  menu.map((item) =>
    item.id === id ? { ...item, ...patch } : { ...item, children: item.children.map((c) => (c.id === id ? { ...c, ...patch } : c)) }
  )

/** Removes a link, or a dropdown with the links in it. */
export const removeHeaderLink = (menu: HeaderMenu, id: string): HeaderMenu =>
  menu.filter((item) => item.id !== id).map((item) => ({ ...item, children: item.children.filter((c) => c.id !== id) }))

/** Whether a link can go to `to`: only a link with nothing under it goes into a dropdown, and a dropdown holds so many. */
export function canMoveHeaderLink(menu: HeaderMenu, id: string, to: HeaderPlace) {
  const found = findHeaderLink(menu, id)
  if (!found || found.link.id === to.parent) return false
  const hasChildren = 'children' in found.link && found.link.children.length > 0
  if (to.parent === null) return found.place.parent === null || menu.length < MENU_LIMITS.topLevel
  const target = menu.find((i) => i.id === to.parent)
  if (!target || hasChildren) return false
  return found.place.parent === to.parent || target.children.length < MENU_LIMITS.dropdown
}

/**
 * Moves a link to `to`, counted as if it were already out of its old place.
 * Into a link that has no dropdown yet, it makes one: that link's own address
 * is kept for if its dropdown empties again.
 */
export function moveHeaderLink(menu: HeaderMenu, id: string, to: HeaderPlace): HeaderMenu {
  if (!canMoveHeaderLink(menu, id, to)) return menu
  const found = findHeaderLink(menu, id)!
  const rest = removeHeaderLink(menu, id)
  const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max))

  if (to.parent === null) {
    const moved: HeaderItem = 'children' in found.link ? found.link : { ...found.link, children: [] }
    const next = [...rest]
    next.splice(clamp(to.index, next.length), 0, moved)
    return next
  }
  const { id: linkId, label, href, gold } = found.link
  return rest.map((item) => {
    if (item.id !== to.parent) return item
    const children = [...item.children]
    children.splice(clamp(to.index, children.length), 0, { id: linkId, label, href, gold })
    return { ...item, children }
  })
}

export const addHeaderLink = (menu: HeaderMenu, link: MenuLink, parent: string | null): HeaderMenu =>
  parent === null
    ? [...menu, { ...link, children: [] }]
    : menu.map((item) => (item.id === parent ? { ...item, children: [...item.children, link] } : item))

/** A new dropdown at the end of the top row, to drag links into. */
export const addHeaderDropdown = (menu: HeaderMenu, label: string): HeaderMenu => [...menu, { ...blankLink(label, ''), children: [] }]

/* ── The footer: columns of links ── */

export interface FooterPlace {
  column: string
  index: number
}

export function findFooterLink(menu: FooterMenu, id: string): { link: MenuLink; place: FooterPlace } | null {
  for (const column of menu) {
    const index = column.links.findIndex((l) => l.id === id)
    if (index >= 0) return { link: column.links[index], place: { column: column.id, index } }
  }
  return null
}

export const updateFooterLink = (menu: FooterMenu, id: string, patch: LinkPatch): FooterMenu =>
  menu.map((column) => ({ ...column, links: column.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) }))

export const removeFooterLink = (menu: FooterMenu, id: string): FooterMenu => menu.map((column) => ({ ...column, links: column.links.filter((l) => l.id !== id) }))

export const setFooterTitle = (menu: FooterMenu, column: string, title: string): FooterMenu => menu.map((c) => (c.id === column ? { ...c, title } : c))

export function canMoveFooterLink(menu: FooterMenu, id: string, to: FooterPlace) {
  const found = findFooterLink(menu, id)
  const target = menu.find((c) => c.id === to.column)
  return !!found && !!target && (found.place.column === to.column || target.links.length < MENU_LIMITS.columnLinks)
}

/** Moves a link to `to`, within its column or into another, counted as if it were already out of its old place. */
export function moveFooterLink(menu: FooterMenu, id: string, to: FooterPlace): FooterMenu {
  if (!canMoveFooterLink(menu, id, to)) return menu
  const { link } = findFooterLink(menu, id)!
  return removeFooterLink(menu, id).map((column) => {
    if (column.id !== to.column) return column
    const links = [...column.links]
    links.splice(Math.max(0, Math.min(to.index, links.length)), 0, link)
    return { ...column, links }
  })
}

export const addFooterLink = (menu: FooterMenu, link: MenuLink, column: string): FooterMenu =>
  menu.map((c) => (c.id === column ? { ...c, links: [...c.links, link] } : c))
