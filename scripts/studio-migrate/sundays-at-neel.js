import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block } from './helpers.js'

/* ── Sundays@Neel ─────────────────────────────────────── */
export async function sundaysAtNeel(content) {
  const { pageContent } = await import('../../lib/constants/page-content/sundays-at-neel.ts')
  const { t } = pageCopy(content, pageContent)
  const heading = t('sundays_hero_heading')

  return {
    title: 'Sundays@Neel',
    path: '/sundays-at-neel',
    doc: {
      ...emptyDocument('pops'),
      seo: {
        title: 'Sundays@Neel',
        description: 'Sunday afternoon concerts by The Pops Orchestra at Neel Performing Arts Center in Bradenton, with dates, programs and tickets.',
        image: null
      },
      blocks: [
        block('pageHeader', { background: 'plain' }, {
          crumb: heading,
          eyebrow: t('sundays_page_title'),
          heading,
          description: t('sundays_page_subtitle'),
          address: t('sundays_venue_address')
        }),
        // the concerts come from CueBox and the packages from Subscriptions, as they do now
        block('concerts', { layout: 'cards' }, {
          source: 'sundays',
          limit: 'all',
          heading: t('sundays_season_heading'),
          buttonLabel: t('sundays_tickets_button'),
          empty: t('sundays_empty_message')
        }),
        block('packages', { layout: 'cards' }, {
          which: 'sundays',
          heading: t('sundays_bundle_heading'),
          intro: t('sundays_bundle_intro'),
          buttonLabel: t('sundays_package_button'),
          // the phone number and email become links on the page, as they were
          help: [t('sundays_help_intro'), t('sundays_help_call'), t('sundays_box_office_phone'), t('sundays_help_email'), t('sundays_box_office_email'), t('sundays_help_outro')]
            .filter(Boolean)
            .join(' ')
        })
      ]
    }
  }
}
