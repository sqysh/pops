import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block, item, link } from './helpers.js'

/* ── Concerts: shown once published, and its "coming soon" screen while it's offline ── */
export async function concerts(content) {
  const { pageContent } = await import('../../lib/constants/page-content/concerts.ts')
  const { t, list } = pageCopy(content, pageContent)
  const heading = t('concerts_hero_title')

  return {
    title: 'Concerts',
    path: '/concerts',
    doc: {
      ...emptyDocument('pops'),
      seo: { title: `${heading} and Tickets`, description: 'See every Pops Orchestra concert in Sarasota and Bradenton, with dates, venues and tickets.', image: null },
      blocks: [
        block('pageHeader', { background: 'plain' }, {
          crumb: t('concerts_hero_breadcrumb'),
          eyebrow: t('concerts_hero_overline'),
          heading,
          description: t('concerts_hero_description')
        }),
        block('cta', { style: 'box' }, {
          heading: t('concerts_intro_heading'),
          body: list('concerts_intro_paragraphs').join('\n'),
          primary: link(t('concerts_intro_button'), t('concerts_intro_button_url'))
        }),
        // the concerts come from CueBox, as they do now
        block('concerts', { layout: 'rows' }, {
          source: 'all',
          limit: 'all',
          cardLabel: t('concerts_card_eyebrow'),
          buttonLabel: t('concerts_buy_button'),
          empty: t('concerts_empty_message')
        }),
        block('contact', { layout: 'line' }, {
          closing: t('concerts_footer_label'),
          links: [item({ link: link(t('concerts_footer_home'), '/') }), item({ link: link(t('concerts_footer_donate'), '/donate') })],
          phone: t('concerts_footer_phone')
        })
      ]
    }
  }
}
