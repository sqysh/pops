import { isActiveHref, type ShownHeaderItem } from '@/lib/studio/menus'

export interface NavigationLinksProps {
  textKey: string
  linkKey?: string
  active?: boolean
  isButton?: boolean
  /** Drawn in gold, as Bubbles Bash is. */
  gold?: boolean
  isExternal?: boolean
  links?: { linkKey: string; textKey: string; active?: boolean; isExternal?: boolean }[]
}

/** The header menu (from Studio → Menus) as the header and drawer draw it, with the page being viewed marked. */
export const getNavigationLinks = (path: string, menu: ShownHeaderItem[]): NavigationLinksProps[] =>
  menu.map((item) => {
    if (!item.children.length) {
      return { textKey: item.label, linkKey: item.href, active: isActiveHref(path, item.href), gold: item.gold, isExternal: item.external }
    }
    const links = item.children.map((child) => ({ textKey: child.label, linkKey: child.href, active: isActiveHref(path, child.href), isExternal: child.external }))
    return { textKey: item.label, isButton: true, active: links.some((l) => l.active), gold: item.gold, links }
  })
