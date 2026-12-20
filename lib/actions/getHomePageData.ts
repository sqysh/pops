'use server'

import prisma from '@/prisma/client'
import { BUBBLES_BASH_SETTING_KEY, BUBBLES_BASH_SLUG } from '@/lib/constants/bubbles-bash.constants'
import { bubblesBashLive } from '@/lib/utils/bubbles-bash.utils'
import { switchedPageLive } from '@/lib/utils/page-switch.utils'
import { getPage } from './page/getPage'
import { getSponsors } from './sponsor/getSponsors'
import { getTestimonials } from './testimonial/getTestimonials'

export async function getHomePageData() {
  const [pageData, sponsorsData, testimonialsData, events, news, concertsPageLive, bubblesBashSetting, concertsPage] = await Promise.all([
    getPage('home').catch(() => null),
    getSponsors().catch(() => ({ data: [] })),
    getTestimonials().catch(() => ({ data: [] })),
    // published events still to come, soonest first (drafts and past events used to take the ten places)
    prisma.event
      .findMany({
        where: { status: 'PUBLISHED', date: { gte: new Date() } },
        orderBy: { date: 'asc' },
        take: 10
      })
      .catch(() => []),
    prisma.news
      .findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
        take: 5
      })
      .catch(() => []),
    prisma.siteSetting.findUnique({ where: { key: 'concertsPageLive' } }).catch(() => null),
    prisma.siteSetting.findUnique({ where: { key: BUBBLES_BASH_SETTING_KEY } }).catch(() => null),
    prisma.page.findUnique({ where: { slug: 'concerts' }, select: { mode: true, published: true, trashedAt: true } }).catch(() => null)
  ])

  // the home page's Bubbles Bash feature still reads the Page Content wording; it shows whenever the event page does
  const bashPage = await getPage(BUBBLES_BASH_SLUG).catch(() => null)
  const bubblesBashContent = bubblesBashLive(bubblesBashSetting, bashPage) ? (bashPage?.content ?? []) : null

  return {
    bubblesBashContent,
    pageData: pageData?.content,
    // a sponsor switched off in the admin leaves the home page
    sponsors: (sponsorsData?.data ?? []).filter((s) => s.isActive !== false),
    // in the order set in the admin
    testimonials: [...(testimonialsData?.data ?? [])].sort((a, b) => a.displayOrder - b.displayOrder),
    events,
    news,
    // the season lineup links to /concerts only while it shows the concerts (not its "coming soon" screen)
    concertsPageLive: switchedPageLive(concertsPageLive, concertsPage)
  }
}
