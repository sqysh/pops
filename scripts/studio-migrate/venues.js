import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block } from './helpers.js'

/* ── Venues ───────────────────────────────────────────── */
export async function venues(content) {
  const { pageContent } = await import('../../lib/constants/page-content/venues.ts')
  const { t } = pageCopy(content, pageContent)

  return {
    title: 'Venues',
    path: '/venues',
    doc: {
      ...emptyDocument('pops'),
      seo: {
        title: 'Concert Venues and Seating',
        description: 'Find where The Pops Orchestra performs in Sarasota and Bradenton, with seating charts for each venue.',
        image: null
      },
      blocks: [
        block('pageHeader', { background: 'plain' }, {
          crumb: t('venues_hero_breadcrumb'),
          eyebrow: t('venues_hero_eyebrow'),
          heading: t('venues_hero_heading'),
          description: t('venues_hero_description')
        }),
        // the venues come from the Venues page in the admin, as they do now; the seating charts stay in the code, matched by venue name
        block('venues', { layout: 'cards' }, {})
      ]
    }
  }
}
