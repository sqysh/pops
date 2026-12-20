import 'server-only'
import prisma from '@/prisma/client'
import type { PageDocument } from '@/lib/studio/document'
import { FORM_PAGES, type FormKey, type LiveData, type TeamGroup } from '@/lib/studio/live'
import { listCueBoxEvents } from '@/lib/actions/cuebox/listCueBoxEvents'
import { listCueBoxEventInstances } from '@/lib/actions/cuebox/listCueBoxEventInstances'
import { getSubscriptions } from '@/lib/actions/subscription'
import { seasonRange } from '@/lib/utils/cuebox.utils'
import { getMenuContext } from '@/lib/actions/menus/getSiteMenus'

/** Visitors share one CueBox response for this long, so a sold out show shows within a minute. */
const CUEBOX_CACHE_SECONDS = 60

const GROUPS: readonly TeamGroup[] = ['STAFF', 'MUSICIAN', 'BOARD_MEMBER']

/**
 * The admin data a page's live blocks show: only what its visible blocks
 * need, or everything (the editor's canvas, where any block can be added).
 * A source that can't be read comes back empty, so the page still draws.
 */
export async function getLiveData(doc: PageDocument | null, everything = false): Promise<LiveData> {
  const blocks = (doc?.blocks ?? []).filter((b) => !b.hidden)
  const uses = (type: string) => everything || blocks.some((b) => b.type === type && b.variant.source !== 'typed')
  const groups = everything
    ? GROUPS
    : GROUPS.filter((g) => blocks.some((b) => b.type === 'people' && b.variant.source !== 'typed' && b.content.group === g))

  const formKeys = (Object.keys(FORM_PAGES) as FormKey[]).filter(
    (k) => everything || blocks.some((b) => b.type === 'form' && (b.variant.form ?? 'contact') === k)
  )

  const [members, photos, articles, concerts, packages, venues, sponsors, testimonials, events, menu, formPages] = await Promise.all([
    groups.length
      ? prisma.teamMember
          .findMany({
            where: { isPublished: true, role: { in: [...groups] } },
            orderBy: { displayOrder: 'asc' },
            select: { id: true, role: true, firstName: true, lastName: true, position: true, imageUrl: true, videoUrl: true }
          })
          .catch(() => [])
      : [],
    uses('photoGrid')
      ? prisma.photoGalleryImage.findMany({ orderBy: { createdAt: 'desc' }, select: { id: true, imageUrl: true, imageFilename: true } }).catch(() => [])
      : null,
    uses('news')
      ? prisma.news
          .findMany({ where: { isPublished: true }, orderBy: { createdAt: 'desc' }, select: { id: true, title: true, excerpt: true, imageUrl: true, createdAt: true } })
          .catch(() => [])
      : null,
    uses('concerts')
      ? Promise.all([
          listCueBoxEvents({ cacheSeconds: CUEBOX_CACHE_SECONDS }).catch(() => null),
          listCueBoxEventInstances({ ...seasonRange(), cacheSeconds: CUEBOX_CACHE_SECONDS }).catch(() => null)
        ])
      : null,
    uses('packages') ? getSubscriptions().catch(() => null) : null,
    uses('venues')
      ? prisma.venue
          .findMany({
            orderBy: { createdAt: 'desc' },
            select: { id: true, name: true, capacity: true, accessibility: true, immersiveEnvironment: true, parking: true, imageUrl: true, imageFilename: true, address: true, city: true }
          })
          .catch(() => [])
      : null,
    uses('logos')
      ? prisma.sponsor
          .findMany({ where: { isActive: true }, orderBy: [{ amount: 'desc' }, { createdAt: 'desc' }], select: { id: true, name: true, filePath: true, externalLink: true, level: true } })
          .catch(() => [])
      : null,
    uses('testimonials')
      ? prisma.testimonial
          .findMany({ where: { isPublished: true }, orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }], select: { id: true, quote: true, author: true, title: true } })
          .catch(() => [])
      : null,
    uses('events')
      ? prisma.event
          .findMany({
            where: { status: 'PUBLISHED', date: { gte: new Date() } },
            orderBy: { date: 'asc' },
            select: { id: true, title: true, date: true, location: true, description: true }
          })
          .catch(() => [])
      : null,
    // links to pages that aren't live hide (the lineup's, a promo's button): the same rule the menus follow
    getMenuContext().catch(() => null),
    formKeys.length
      ? prisma.page.findMany({ where: { slug: { in: formKeys.map((k) => FORM_PAGES[k]) } }, select: { slug: true, content: true } }).catch(() => [])
      : null
  ])

  return {
    ...(groups.length
      ? { team: Object.fromEntries(groups.map((g) => [g, members.filter((m) => m.role === g).map(({ role: _role, ...m }) => m)])) }
      : {}),
    ...(photos ? { gallery: photos } : {}),
    ...(articles ? { news: articles.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() })) } : {}),
    ...(concerts
      ? {
          concerts: {
            events: (concerts[0]?.success && concerts[0].data) || [],
            instances: (concerts[1]?.success && concerts[1].data) || [],
            // CueBox being down is not the same as having no concerts: the block says which
            failed: !concerts[0]?.success
          }
        }
      : {}),
    // same rule as the admin states: on sale and visible
    ...(packages
      ? {
          packages: (packages.data ?? [])
            .filter((p) => p.isVisible && p.status === 'ON_SALE')
            .map(({ id, name, tagline, description, pricingTiers, publicUrl }) => ({ id, name, tagline, description, pricingTiers, publicUrl }))
        }
      : {}),
    ...(venues ? { venues } : {}),
    ...(sponsors ? { sponsors } : {}),
    ...(testimonials ? { testimonials } : {}),
    ...(events ? { events: events.map((e) => ({ ...e, date: e.date.toISOString() })) } : {}),
    hidden: menu?.hidden ?? [],
    ...(formPages ? { forms: Object.fromEntries(formKeys.map((k) => [k, formPages.find((p) => p.slug === FORM_PAGES[k])?.content ?? []])) } : {})
  }
}
