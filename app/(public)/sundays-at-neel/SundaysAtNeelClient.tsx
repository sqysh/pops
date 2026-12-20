'use client'

import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import { CueBoxEvent, CueBoxEventInstance } from '@/types/cuebox.types'
import { ISubscription } from '@/types/entities/subscription.types'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/sundays-at-neel'
import { selectConcerts } from '@/lib/utils/concert-selection'
import { SeriesGrid, SeriesHeading } from './_components/SeriesGrid'
import { PackageList } from './_components/PackageList'

export const SERIES_LINK =
  'text-sunburst underline underline-offset-2 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunburst rounded-sm'

interface Props {
  concerts: CueBoxEvent[]
  instances: CueBoxEventInstance[]
  subscriptions: ISubscription[]
  content: unknown
}

export const SundaysAtNeelClient = ({ concerts, instances, subscriptions, content }: Props) => {
  const { t } = pageCopy(content, pageContent)

  const heading = t('sundays_hero_heading')
  const address = t('sundays_venue_address')
  const phone = t('sundays_box_office_phone')
  const email = t('sundays_box_office_email')
  const mapUrl = `https://www.google.com/maps/search/${encodeURIComponent(address)}`
  // "941-926-POPS (7677)" strips to 9419267677, so the printed number stays
  // friendly while the link still dials
  const tel = `+1${phone.replace(/\D/g, '')}`

  // One card per concert, showing its earliest qualifying performance
  const cards = selectConcerts(concerts, instances, 'sundays').map((c) => ({ concert: c.event, inst: c.instances[0] }))

  return (
    <main id="main-content">
      <CompactPageHero
        homeLabel={t('sundays_hero_home_crumb')}
        breadcrumbLabel={t('sundays_sr_breadcrumb')}
        breadcrumb={heading}
        heading={heading}
        eyebrow={t('sundays_page_title')}
        description={
          <>
            {t('sundays_page_subtitle')}{' '}
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className={SERIES_LINK}>
              {address}
            </a>
          </>
        }
      />

      <div className="px-4 760:px-6 990:px-12">
        <section aria-labelledby="series-heading" className="relative z-10 max-w-5xl mx-auto py-16 760:py-20 990:py-28">
          <SeriesHeading id="series-heading">{t('sundays_season_heading')}</SeriesHeading>
          <SeriesGrid cards={cards} content={content} />

          {subscriptions.length > 0 && (
            <div className="mt-20 760:mt-24 pt-14 760:pt-16 border-t border-white/10">
              <PackageList
                packages={subscriptions}
                headingId="subscriptions-heading"
                heading={t('sundays_bundle_heading')}
                intro={t('sundays_bundle_intro')}
                content={content}
                help={
                  <>
                    {t('sundays_help_intro')} {t('sundays_help_call')}{' '}
                    <a href={`tel:${tel}`} className={SERIES_LINK}>
                      {phone}
                    </a>{' '}
                    {t('sundays_help_email')}{' '}
                    <a href={`mailto:${email}`} className={SERIES_LINK}>
                      {email}
                    </a>{' '}
                    {t('sundays_help_outro')}
                  </>
                }
              />
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
