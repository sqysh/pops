import PageContentEditorClient, { EditorPage } from '@/app/(authenticated)/admin/page-content-editor/PageContentEditorClient'
import type { Page } from '@prisma/client'
import prisma from '@/prisma/client'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { StoredField } from '@/lib/page-content/merge'
import { pageName, pagePath } from '@/lib/utils/page.utils'
import { requireStaffPage } from '@/lib/auth/guards'

/** Wording a saved menu (Studio → Menus) has taken over: the page it's on, the menu, and what to say. */
const MOVED_TO_MENUS = [
  {
    slug: 'navigation',
    menu: 'header',
    notice: 'The header menu is now edited in Studio → Menus, so the names under Main Menu, Education Menu, About Menu, Support Menu and More Menu no longer change the site. The rest of this wording still does.'
  },
  {
    slug: 'footer',
    menu: 'footer',
    notice: 'The footer’s link columns are now edited in Studio → Menus, so Quick Links, Season Links and Get Involved Links no longer change the site. The rest of this wording still does.'
  }
]

/**
 * Pages Studio draws whose wording Page Content still supplies, and which of
 * their sections: the forms (all but their page header, which is Studio's)
 * and the screen Concerts shows while it's offline. Every other page in
 * Studio is edited there, so it leaves this list; site text that isn't a page
 * (the header, footer, sign-in and error screens) stays.
 */
const STILL_HERE: Record<string, (section: string) => boolean> = {
  contact: (section) => section !== 'Hero',
  subscribe: (section) => section !== 'Hero',
  'camp-application': (section) => section !== 'Hero',
  concerts: (section) => section === 'Coming Soon Page'
}

/** Old slugs the seed carries over; once it has run they no longer exist. */
const RETIRED_SLUGS = new Set(['bubble-bash'])

const toValue = (value: unknown, array: boolean) => {
  if (array) return Array.isArray(value) ? value.map(String) : []
  return typeof value === 'string' ? value : ''
}

export default async function PageContentEditorPage({ searchParams }) {
  await requireStaffPage()

  const { slug } = await searchParams
  const [rows, menus]: [Page[], { key: string }[]] = await Promise.all([
    prisma.page.findMany({ orderBy: { slug: 'asc' } }).catch(() => []),
    prisma.siteMenu.findMany({ select: { key: true } }).catch(() => [])
  ])
  const savedMenus = new Set(menus.map((m) => m.key))
  const rowsBySlug = new Map(rows.map((row) => [row.slug, row]))

  // What the website reads comes from the code; what has been written comes from
  // the database. Show every page the website reads, plus any stored page that
  // the website no longer reads, so nothing saved is hidden from view.
  const slugs = new Set([
    ...PAGE_CONTENT.map((defs) => defs.slug),
    ...rows.map((row) => row.slug).filter((s) => !RETIRED_SLUGS.has(s))
  ])

  // a page drawn by Studio is edited there, unless Page Content still supplies part of it
  const inStudio = (pageSlug: string) => rowsBySlug.get(pageSlug)?.mode === 'BLOCKS'
  const shown = [...slugs].filter((pageSlug) => !inStudio(pageSlug) || pageSlug in STILL_HERE)

  const pages: EditorPage[] = shown.map((pageSlug) => {
    const keep = inStudio(pageSlug) ? STILL_HERE[pageSlug] : null
    const allDefs = PAGE_CONTENT.find((d) => d.slug === pageSlug)?.content ?? []
    const defs = allDefs.filter((def) => !keep || keep(def.section))
    const content = rowsBySlug.get(pageSlug)?.content
    const stored = (Array.isArray(content) ? content : []) as unknown as StoredField[]
    const storedById = new Map(stored.map((f) => [f.id, f]))
    // wording for the sections Studio took over is still the page's, not left over
    const declared = new Set(allDefs.map((d) => d.id))

    return {
      slug: pageSlug,
      name: pageName(pageSlug),
      path: pagePath(pageSlug),
      fields: defs.map((def) => {
        const array = def.type === 'array'
        return {
          id: def.id,
          type: array ? 'array' : def.type === 'textarea' ? 'textarea' : 'text',
          label: def.label,
          section: def.section,
          optional: !!def.optional,
          defaultValue: toValue(def.value, array),
          value: storedById.has(def.id) ? toValue(storedById.get(def.id)!.value, array) : toValue(def.value, array)
        }
      }),
      notice: MOVED_TO_MENUS.find((m) => m.slug === pageSlug && savedMenus.has(m.menu))?.notice ?? null,
      unused: stored
        .filter((f) => !declared.has(f.id))
        .map((f) => ({
          id: f.id,
          label: f.label || f.id,
          value: Array.isArray(f.value) ? f.value.join('\n') : String(f.value ?? '')
        }))
    }
  })

  return <PageContentEditorClient pages={pages} slug={slug} />
}
