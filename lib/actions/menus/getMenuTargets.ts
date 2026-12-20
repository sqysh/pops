'use server'

import { denied, requireStudio } from '@/lib/auth/guards'
import { linkLabel } from '@/lib/studio/menus'
import { getMenuContext, getSiteMenus } from './getSiteMenus'
import type { AddToMenuWhere } from './saveSiteMenu'

export interface MenuTarget {
  label: string
  where: AddToMenuWhere
}

export type MenuTargetsResult = { success: true; inMenu: boolean; targets: MenuTarget[] } | { success: false; error: string }

/**
 * Where a new page's link could go, for "Add it to the menu?" after its first
 * publish: the header's top row, each of its dropdowns, each footer column.
 * `inMenu` says a menu already links to `href`, so there's nothing to offer.
 */
export async function getMenuTargets(href: string): Promise<MenuTargetsResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  const [{ header, footer }, { names }] = await Promise.all([getSiteMenus(), getMenuContext()])
  const inMenu =
    header.some((i) => i.href === href || i.children.some((c) => c.href === href)) || footer.some((c) => c.links.some((l) => l.href === href))

  return {
    success: true,
    inMenu,
    targets: [
      { label: 'The header’s top row', where: { menu: 'header', under: null } },
      ...header
        .filter((i) => i.children.length > 0)
        .map((i): MenuTarget => ({ label: `The header’s “${linkLabel(i, names)}” dropdown`, where: { menu: 'header', under: i.id } })),
      ...footer.map((c): MenuTarget => ({ label: `The footer’s “${c.title}” column`, where: { menu: 'footer', column: c.id } }))
    ]
  }
}
