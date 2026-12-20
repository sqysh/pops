import { pageMetadata } from '@/lib/config/seo'
import { notFound } from 'next/navigation'
import prisma from '@/prisma/client'
import { PageField } from '@/types/page.types'
import { BUBBLES_BASH_SETTING_KEY, BUBBLES_BASH_SLUG } from '@/lib/constants/bubbles-bash.constants'
import BubbleBashClient from './BubbleBashClient'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { StudioPage } from '@/components/studio/StudioPage'
import { JsonLd } from '@/lib/layout/JsonLd'
import { galaJsonLd, studioEventJsonLd } from '@/lib/config/structured-data'
import { pageCopy } from '@/lib/page-content/copy'
import { publicUrlProblem } from '@/lib/page-content/url'
import { pageContent } from '@/lib/constants/page-content/bubbles-bash'
import { getLiveData } from '@/lib/actions/page/getLiveData'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Bubbles Bash',
  description:
    'A sit-down fundraising dinner with The Pops Orchestra of Bradenton and Sarasota. Tickets, sponsorships and underwriting.',
  path: '/bubbles-bash'
})

export default async function BubbleBashPage() {
  // a Studio preview shows even while the page is switched off, so it can be prepared in advance
  const studio = await getStudioDocument(BUBBLES_BASH_SLUG)
  if (studio?.preview) return <StudioPage doc={studio.doc} slug={BUBBLES_BASH_SLUG} preview live={await getLiveData(studio.doc)} />

  const [setting, page] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: BUBBLES_BASH_SETTING_KEY } }).catch(() => null),
    prisma.page.findUnique({ where: { slug: BUBBLES_BASH_SLUG } }).catch(() => null)
  ])

  // once the page is in Studio, Publish and Take offline decide whether it shows, not the switch in Settings
  if (page?.mode === 'BLOCKS') {
    if (!studio) notFound()
    const event = studioEventJsonLd(studio.doc, studio.title, '/bubbles-bash')
    return (
      <>
        {event && <JsonLd data={event} />}
        <StudioPage doc={studio.doc} slug={BUBBLES_BASH_SLUG} preview={false} live={await getLiveData(studio.doc)} />
      </>
    )
  }
  if (!setting?.value) notFound()

  const content = (page?.content as unknown as PageField[]) ?? []

  // the event is described from the same wording the page shows, so the two cannot disagree
  const { t, list } = pageCopy(content, pageContent)
  const ticketUrl = t('bash_ticket_url')
  const event = galaJsonLd({
    name: t('bash_title'),
    description: list('bash_description').join(' '),
    dateText: t('bash_date'),
    timeText: t('bash_time'),
    venueName: t('bash_venue_name'),
    venueAddress: t('bash_venue_address'),
    ticketUrl: publicUrlProblem(ticketUrl) ? '' : ticketUrl,
    path: '/bubbles-bash'
  })

  return (
    <>
      {event && <JsonLd data={event} />}
      <BubbleBashClient content={content} />
    </>
  )
}
