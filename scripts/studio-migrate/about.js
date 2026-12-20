import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { richFromParagraphs } from '../../lib/studio/rich-text.ts'
import { block } from './helpers.js'

/* ── About ────────────────────────────────────────────── */
export async function about(content) {
  const { pageContent } = await import('../../lib/constants/page-content/about.ts')
  const { t } = pageCopy(content, pageContent)

  return {
    title: 'About',
    path: '/about',
    doc: {
      ...emptyDocument('pops'),
      seo: {
        title: 'About Us',
        description:
          "Learn about The Pops Orchestra of Bradenton and Sarasota: our story, our musicians and our mission to bring live orchestral music to Florida's Cultural Coast.",
        image: null
      },
      blocks: [
        block('pageHeader', { background: 'plain' }, {
          crumb: t('about_hero_breadcrumb'),
          eyebrow: t('about_hero_eyebrow'),
          heading: t('about_hero_heading'),
          description: t('about_aside_subheading')
        }),
        block('story', { sidebar: 'left' }, {
          eyebrow: t('about_story_eyebrow'),
          body: richFromParagraphs([1, 2, 3, 4].map((n) => t(`about_paragraph_${n}`))),
          sideEyebrow: t('about_aside_eyebrow'),
          sideHeading: t('about_aside_heading'),
          sideText: t('about_aside_paragraph'),
          // the photo was written into the page's code; Studio makes it changeable
          sidePhoto: { src: '/images/about-1.jpg', alt: t('about_image_alt') },
          sideList: [1, 2, 3].map((n) => t(`about_detail_${n}`)).filter(Boolean)
        })
      ]
    }
  }
}
