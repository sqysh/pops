import { pageMetadata } from '@/app/lib/config/seo'
import { notFound } from 'next/navigation'
import prisma from '@/prisma/client'
import { PageField } from '@/app/types/page.types'
import { BUBBLES_BASH_SETTING_KEY, BUBBLES_BASH_SLUG } from '@/app/lib/constants/bubbles-bash.constants'
import BubbleBashClient from './BubbleBashClient'
import { JsonLd } from '@/app/lib/layout/JsonLd'
import { galaJsonLd } from '@/app/lib/config/structured-data'
import { pageCopy } from '@/app/lib/page-content/copy'
import { publicUrlProblem } from '@/app/lib/page-content/url'
import { pageContent } from '@/app/lib/constants/page-content/bubbles-bash'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Bubbles Bash',
  description:
    'A sit-down fundraising dinner with The Pops Orchestra of Bradenton and Sarasota. Tickets, sponsorships and underwriting.',
  path: '/bubbles-bash'
})

export default async function BubbleBashPage() {
  const [setting, page] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: BUBBLES_BASH_SETTING_KEY } }).catch(() => null),
    prisma.page.findUnique({ where: { slug: BUBBLES_BASH_SLUG } }).catch(() => null)
  ])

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
