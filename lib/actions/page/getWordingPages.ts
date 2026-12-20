import 'server-only'
import prisma from '@/prisma/client'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import type { StoredField } from '@/lib/page-content/merge'
import { pagePath } from '@/lib/utils/page.utils'
import type { EditorPage } from '@/app/(authenticated)/admin/studio/[slug]/_components/site/SiteWording'

const toValue = (value: unknown, array: boolean) => {
  if (array) return Array.isArray(value) ? value.map(String) : []
  return typeof value === 'string' ? value : ''
}

/**
 * Wording kept outside pages, for Menus' "Header and footer text": each part
 * of the site named, with the sections of it to show (its menu links are
 * edited as links, so they stay out).
 */
export async function getWordingPages(
  parts: { slug: string; name: string; show: (section: string) => boolean }[]
): Promise<EditorPage[]> {
  const rows = await prisma.page
    .findMany({ where: { slug: { in: parts.map((p) => p.slug) } }, select: { slug: true, content: true } })
    .catch(() => [])

  return parts.map(({ slug, name, show }) => {
    const defs = (PAGE_CONTENT.find((d) => d.slug === slug)?.content ?? []).filter((def) => show(def.section))
    const content = rows.find((r) => r.slug === slug)?.content
    const stored = (Array.isArray(content) ? content : []) as unknown as StoredField[]
    const storedById = new Map(stored.map((f) => [f.id, f]))
    return {
      slug,
      name,
      path: pagePath(slug),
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
      notice: null,
      unused: []
    }
  })
}
