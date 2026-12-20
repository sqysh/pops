export const dynamic = 'force-dynamic'

import { MetadataRoute } from 'next'
import prisma from '@/prisma/client'
import { BUBBLES_BASH_SETTING_KEY, BUBBLES_BASH_SLUG } from '@/lib/constants/bubbles-bash.constants'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { bubblesBashLive } from '@/lib/utils/bubbles-bash.utils'
import { SITE_URL } from '@/lib/config/seo'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL

  // Pages whose wording lives in Page Content; their date is when it was last saved.
  // A page with no saved wording gets no date rather than a made-up one.
  const staticPages = [
    {
      url: baseUrl,
      changeFrequency: 'daily' as const,
      priority: 1.0
    },
    {
      url: `${baseUrl}/concerts`,
      changeFrequency: 'monthly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/student-performers`,
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/student-scholarships`,
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/venues`,
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/robyn-bell`,
      changeFrequency: 'monthly' as const,
      priority: 0.7
    },
    {
      url: `${baseUrl}/board-members`,
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/staff`,
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/musicians`,
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/donate`,
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/sundays-at-neel`,
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/advertise-with-us`,
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/sponsorship-opportunities`,
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/subscribe`,
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/media`,
      changeFrequency: 'monthly' as const,
      priority: 0.9
    }
  ]

  // pages that come from the database; a database hiccup must not take the sitemap down with it
  const [news, team, bashSetting, bashPage, pageDates] = await Promise.all([
    prisma.news.findMany({ where: { isPublished: true }, select: { id: true, updatedAt: true } }).catch(() => []),
    prisma.teamMember
      .findMany({ where: { isPublished: true }, select: { id: true, role: true, updatedAt: true } })
      .catch(() => []),
    prisma.siteSetting.findUnique({ where: { key: BUBBLES_BASH_SETTING_KEY } }).catch(() => null),
    prisma.page
      .findUnique({ where: { slug: BUBBLES_BASH_SLUG }, select: { mode: true, published: true, title: true, trashedAt: true } })
      .catch(() => null),
    prisma.page
      .findMany({ select: { slug: true, path: true, mode: true, updatedAt: true, publishedAt: true, trashedAt: true } })
      .catch(() => [])
  ])

  const savedAt = new Map<string, Date>(pageDates.map((page) => [page.slug, page.updatedAt] as const))
  const datedBySlug = (url: string) => {
    const date = savedAt.get(url === baseUrl ? 'home' : url.slice(baseUrl.length + 1))
    return date ? { lastModified: date } : {}
  }

  // pages made in Studio, once published (the site's own pages are listed above)
  const builtIn = new Set(PAGE_CONTENT.map((p) => p.slug))
  const studioPages = pageDates.filter((p) => p.path && p.mode === 'BLOCKS' && p.publishedAt && !p.trashedAt && !builtIn.has(p.slug))

  const teamFolder: Record<string, string> = { MUSICIAN: 'musicians', STAFF: 'staff', BOARD_MEMBER: 'board-members' }

  return [
    ...staticPages.map((page) => ({ ...page, ...datedBySlug(page.url) })),
    { url: `${baseUrl}/news`, ...datedBySlug(`${baseUrl}/news`), changeFrequency: 'weekly' as const, priority: 0.7 },
    ...(bubblesBashLive(bashSetting, bashPage)
      ? [
          {
            url: `${baseUrl}/bubbles-bash`,
            ...datedBySlug(`${baseUrl}/bubbles-bash`),
            changeFrequency: 'weekly' as const,
            priority: 0.8
          }
        ]
      : []),
    ...studioPages.map((page) => ({
      url: `${baseUrl}${page.path}`,
      lastModified: page.publishedAt!,
      changeFrequency: 'monthly' as const,
      priority: 0.7
    })),
    ...news.map((article) => ({
      url: `${baseUrl}/news/${article.id}`,
      lastModified: article.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6
    })),
    ...team
      .filter((member) => teamFolder[member.role])
      .map((member) => ({
        url: `${baseUrl}/${teamFolder[member.role]}/${member.id}`,
        lastModified: member.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.5
      }))
  ]
}
