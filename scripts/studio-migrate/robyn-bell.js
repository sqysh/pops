import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument, newBlock } from '../../lib/studio/document.ts'
import { richFromParagraphs } from '../../lib/studio/rich-text.ts'
import { block } from './helpers.js'

/* ── Robyn Bell ───────────────────────────────────────── */
export async function robynBell(content) {
  const { pageContent } = await import('../../lib/constants/page-content/robyn-bell.ts')
  const { t } = pageCopy(content, pageContent)
  // the photos were written into the page's code; Studio makes them changeable
  const photo = '/images/robyn-2.png'

  return {
    title: 'Robyn Bell',
    path: '/robyn-bell',
    doc: {
      ...emptyDocument('pops'),
      seo: { title: 'Robyn Bell, Conductor', description: 'Meet Dr. Robyn Bell, conductor of The Pops Orchestra of Bradenton and Sarasota.', image: null },
      blocks: [
        block('pageHeader', { background: 'plain' }, {
          crumb: t('robyn_bell_hero_breadcrumb'),
          eyebrow: t('robyn_bell_hero_eyebrow'),
          heading: t('robyn_bell_heading'),
          description: t('robyn_bell_subheading')
        }),
        block(
          'story',
          { sidebar: 'right' },
          {
            eyebrow: t('robyn_bell_bio_eyebrow'),
            heading: t('robyn_bell_main_title'),
            image: { src: photo, alt: t('robyn_bell_image_main_alt') },
            body: richFromParagraphs([1, 2, 3, 4].map((n) => t(`robyn_bell_p${n}`))),
            factsLabel: t('robyn_bell_credentials_eyebrow'),
            facts: [t('robyn_bell_credentials'), t('robyn_bell_roles')].filter(Boolean),
            sideEyebrow: t('robyn_bell_side_eyebrow'),
            sideHeading: t('robyn_bell_side_title'),
            sideText: t('robyn_bell_side_p1'),
            sidePhoto: { src: photo, alt: t('robyn_bell_image_portrait_alt') }
          },
          { decor: { ...newBlock('story').decor, backdrop: { src: photo, alt: '' } } }
        )
      ]
    }
  }
}
