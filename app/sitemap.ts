export const dynamic = 'force-dynamic'

import { MetadataRoute } from 'next'
import prisma from '@/prisma/client'
import { BUBBLES_BASH_SETTING_KEY } from '@/app/lib/constants/bubbles-bash.constants'
import { SITE_URL } from '@/app/lib/config/seo'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL

  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1.0
    },
    {
      url: `${baseUrl}/concerts`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/student-performers`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/student-scholarships`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/venues`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/robyn-bell`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7
    },
    {
      url: `${baseUrl}/board-members`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/staff`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/musicians`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/donate`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/sundays-at-neel`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8
    },
    {
      url: `${baseUrl}/advertise-with-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/sponsorship-opportunities`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/subscribe`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9
    },
    {
      url: `${baseUrl}/media`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9
    }
  ]

  // pages that come from the database; a database hiccup must not take the sitemap down with it
  const [news, team, bubblesBash] = await Promise.all([
    prisma.news.findMany({ where: { isPublished: true }, select: { id: true, updatedAt: true } }).catch(() => []),
    prisma.teamMember
      .findMany({ where: { isPublished: true }, select: { id: true, role: true, updatedAt: true } })
      .catch(() => []),
    prisma.siteSetting.findUnique({ where: { key: BUBBLES_BASH_SETTING_KEY } }).catch(() => null)
  ])

  const teamFolder: Record<string, string> = { MUSICIAN: 'musicians', STAFF: 'staff', BOARD_MEMBER: 'board-members' }

  return [
    ...staticPages,
    { url: `${baseUrl}/news`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.7 },
    ...(bubblesBash?.value
      ? [{ url: `${baseUrl}/bubbles-bash`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.8 }]
      : []),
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
