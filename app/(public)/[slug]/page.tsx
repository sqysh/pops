import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { pageMetadata } from '@/lib/config/seo'
import { concertEventsJsonLd, studioEventJsonLd } from '@/lib/config/structured-data'
import { JsonLd } from '@/lib/layout/JsonLd'
import { isAddress } from '@/lib/studio/address'
import { StudioPage } from '@/components/studio/StudioPage'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { concertsOnPage } from '@/lib/utils/concert-selection'

/*
 * Pages made in Studio, at their own address (/summer-gala-2027). The site's own
 * pages have folders of their own, which Next always matches before this one.
 * A page shows once it is published, or as a draft to an admin previewing it.
 */

type Props = { params: Promise<{ slug: string }> }

/** The created page at this address, or null. A name used only by site text (footer, menu) has no address here. */
async function findPage(slug: string) {
  if (!isAddress(slug)) return null
  const studio = await getStudioDocument(slug)
  return studio && studio.path === `/${slug}` ? studio : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await findPage(slug)
  if (!page) return {}
  const title = page.doc.seo.title || page.title
  return pageMetadata({ title, description: page.doc.seo.description || title, path: `/${slug}`, image: page.doc.seo.image?.src || undefined })
}

export default async function StudioCreatedPage({ params }: Props) {
  const { slug } = await params
  const page = await findPage(slug)
  if (!page) notFound()
  // the admin data its live blocks show (concerts, news, the team…)
  const live = await getLiveData(page.doc)
  // an event page, and any concerts it lists, appear in search engines' event results once it is live
  const event = page.preview ? null : studioEventJsonLd(page.doc, page.title, `/${slug}`)
  const concerts = page.preview ? null : concertsOnPage(page.doc, live)
  return (
    <>
      {event && <JsonLd data={event} />}
      {concerts && concerts.events.length > 0 && <JsonLd data={concertEventsJsonLd(concerts.events, concerts.instances)} />}
      <StudioPage doc={page.doc} slug={slug} preview={page.preview} live={live} />
    </>
  )
}
