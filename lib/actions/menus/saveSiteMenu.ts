'use server'

import { revalidatePath } from 'next/cache'
import prisma from '@/prisma/client'
import { denied, requireStudio } from '@/lib/auth/guards'
import { footerMenuSchema, headerMenuSchema, menuProblems, newMenuId, type FooterMenu, type HeaderMenu, type MenuKey } from '@/lib/studio/menus'
import { getSiteMenus } from './getSiteMenus'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

export type SaveSiteMenuResult =
  | { success: true; revision: number; savedAt: string; by: string }
  | { success: false; error: string; conflict?: { by: string | null; at: string | null } }

const KEYS: readonly MenuKey[] = ['header', 'footer']

/**
 * Saves a menu, which puts it on the site at once, like Save Menu in
 * WordPress. Each save is kept as a version. `revision` is the one the screen
 * started from (0 before the first save): if someone else saved since,
 * nothing is written and the screen is told who.
 */
export async function saveSiteMenu(key: MenuKey, items: unknown, revision: number): Promise<SaveSiteMenuResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)
  if (!KEYS.includes(key) || !Number.isInteger(revision)) return { success: false, error: 'This menu is out of date. Reload and try again.' }

  const parsed = key === 'header' ? headerMenuSchema.safeParse(items) : footerMenuSchema.safeParse(items)
  if (!parsed.success) return { success: false, error: `The menu couldn’t be saved: ${parsed.error.issues[0]?.message ?? 'something in it isn’t allowed'}.` }
  const menu = parsed.data as HeaderMenu | FooterMenu
  const problems = menuProblems(key, menu)
  if (problems.length) return { success: false, error: problems[0] }

  const now = new Date()
  const written = await prisma
    .$transaction(async (tx) => {
      if (revision === 0) {
        // the first save, unless someone else's first save got there a moment earlier
        if (await tx.siteMenu.findUnique({ where: { key }, select: { key: true } })) return false
        await tx.siteMenu.create({ data: { key, items: menu as object, revision: 1, updatedBy: gate.name } })
      } else {
        const result = await tx.siteMenu.updateMany({ where: { key, revision }, data: { items: menu as object, revision: { increment: 1 }, updatedBy: gate.name } })
        if (result.count === 0) return false
      }
      await tx.siteMenuVersion.create({ data: { menuKey: key, items: menu as object, createdBy: gate.name } })
      return true
    })
    .catch(() => null)
  if (written === null) return { success: false, error: 'The menu couldn’t be saved. Check your connection and try again.' }

  if (!written) {
    const row = await prisma.siteMenu.findUnique({ where: { key }, select: { updatedBy: true, updatedAt: true } }).catch(() => null)
    return {
      success: false,
      error: 'Someone else saved this menu while you were editing.',
      conflict: { by: row?.updatedBy ?? null, at: row?.updatedAt.toISOString() ?? null }
    }
  }

  // every page draws the menus
  revalidatePath('/', 'layout')
  await logActivity(staffActor(gate), 'menu.save', `saved the ${key} menu`, { key })
  return { success: true, revision: revision + 1, savedAt: now.toISOString(), by: gate.name }
}

export type AddToMenuWhere = { menu: 'header'; under: string | null } | { menu: 'footer'; column: string }

/**
 * Adds one link to a menu and saves it: "Add it to the menu?" after a new
 * page's first publish. `under` is the id of a header dropdown, or null for
 * the top row; `column` a footer column's id.
 */
export async function addMenuLink(where: AddToMenuWhere, label: string, href: string): Promise<SaveSiteMenuResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  const { header, footer, saved } = await getSiteMenus()
  const link = { id: newMenuId(), label: String(label ?? '').trim(), href: String(href ?? '').trim(), gold: false }

  if (where?.menu === 'header') {
    const menu = header.map((item) => ({ ...item, children: [...item.children] }))
    if (where.under) {
      const dropdown = menu.find((item) => item.id === where.under && item.children.length)
      if (!dropdown) return { success: false, error: 'That dropdown isn’t in the menu any more. Choose another place.' }
      dropdown.children.push(link)
    } else menu.push({ ...link, children: [] })
    return saveSiteMenu('header', menu, saved.header?.revision ?? 0)
  }

  if (where?.menu === 'footer') {
    const columns = footer.map((column) => ({ ...column, links: [...column.links] }))
    const column = columns.find((c) => c.id === where.column)
    if (!column) return { success: false, error: 'That footer column isn’t there any more. Choose another place.' }
    column.links.push(link)
    return saveSiteMenu('footer', columns, saved.footer?.revision ?? 0)
  }

  return { success: false, error: 'Choose where the link goes.' }
}
