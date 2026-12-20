import { notFound } from 'next/navigation'
import { pageMetadata } from '@/lib/config/seo'
import { JsonLd } from '@/lib/layout/JsonLd'
import { studioEventJsonLd } from '@/lib/config/structured-data'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { BUBBLES_BASH_SLUG } from '@/lib/constants/bubbles-bash.constants'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Bubbles Bash',
  description:
    'A sit-down fundraising dinner with The Pops Orchestra of Bradenton and Sarasota. Tickets, sponsorships and underwriting.',
  path: '/bubbles-bash'
})

/** Shown while published in Studio, and as a draft to an admin previewing it; "page not found" while taken offline. */
export default async function BubbleBashPage() {
  const studio = await getStudioDocument(BUBBLES_BASH_SLUG)
  if (!studio) notFound()
  // the event is listed in search engines' event results while it's live
  const event = studio.preview ? null : studioEventJsonLd(studio.doc, studio.title, '/bubbles-bash')
  return (
    <>
      {event && <JsonLd data={event} />}
      <StudioPage doc={studio.doc} slug={BUBBLES_BASH_SLUG} preview={studio.preview} live={await getLiveData(studio.doc)} />
    </>
  )
}
