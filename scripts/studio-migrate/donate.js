import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { richFromParagraphs } from '../../lib/studio/rich-text.ts'
import { block, item, link } from './helpers.js'

/* ── Donate ───────────────────────────────────────────── */
export async function donate(content) {
  const { pageContent } = await import('../../lib/constants/page-content/donate.ts')
  const { t, list } = pageCopy(content, pageContent)
  const card = (color, key, image, href, extra = {}) =>
    item({
      color,
      image: { src: image, alt: t(`donate_${key}_label`) },
      label: t(`donate_${key}_label`),
      title: t(`donate_${key}_title`),
      description: t(`donate_${key}_description`),
      prices: [],
      extras: [],
      note: '',
      button: link(t(`donate_${key}_cta`), href),
      ...extra
    })

  return {
    title: 'Donate',
    path: '/donate',
    doc: {
      ...emptyDocument('pops'),
      seo: { title: 'Donate', description: 'Support live music and music education in Sarasota and Bradenton with a donation to The Pops Orchestra.', image: null },
      blocks: [
        block('pageHeader', { background: 'photo' }, {
          crumb: t('donate_hero_breadcrumb'),
          eyebrow: t('donate_hero_overline'),
          heading: t('donate_hero_title'),
          description: t('donate_hero_description'),
          image: { src: '/images/nikki-fire.webp', alt: '' }
        }),
        block('twoColumns', { divider: 'show' }, {
          leftEyebrow: t('donate_ways_eyebrow'),
          leftBody: richFromParagraphs([t('donate_ways_body')]),
          rightEyebrow: t('donate_legacy_eyebrow'),
          rightBody: richFromParagraphs([t('donate_legacy_intro')]),
          // these two links were written into the page's code; Studio makes them editable
          rightLinks: [item({ link: link(t('donate_legacy_email'), 'mailto:Melissa@ThePopsOrchestra.org') }), item({ link: link(t('donate_legacy_phone'), 'tel:9419267677') })],
          rightSignature: t('donate_legacy_contact_name')
        }),
        block('funds', { layout: 'grid' }, {
          secureNote: t('donate_secure_label'),
          cards: [
            card('accent', 'general', '/images/funds-1.png', 'https://thepopsorchestra.app.getcuebox.com/o/21NL0B8D/donate/6ZG83S9R'),
            card('violet', 'chair', '/images/funds-2.png', 'https://thepopsorchestra.app.getcuebox.com/o/21NL0B8D/donate/C4XKQ47C'),
            card('sky', 'education', '/images/funds-3.png', 'https://thepopsorchestra.app.getcuebox.com/o/21NL0B8D/donate/QPC6YLYC', { note: t('donate_education_note') }),
            card('amber', 'sponsorships', '/images/funds-4.png', 'https://thepopsorchestra.app.getcuebox.com/o/21NL0B8D/donate/G2WKC0X8', {
              prices: [1, 2, 3, 4, 5].map((n) => ({ label: t(`donate_sponsorships_tier_${n}_label`), note: n === 2 || n === 3 ? t(`donate_sponsorships_tier_${n}_note`) : '', amount: t(`donate_sponsorships_tier_${n}_amount`) }))
            }),
            card('emerald', 'advertising', '/images/funds-5.png', 'https://thepopsorchestra.app.getcuebox.com/o/21NL0B8D/donate/VCC335D5', {
              prices: [1, 2, 3].map((n) => ({ label: t(`donate_advertising_option_${n}_size`), note: t(`donate_advertising_option_${n}_note`), amount: t(`donate_advertising_option_${n}_price`) }))
            }),
            card('neutral', 'legacy', '/images/funds-6.png', 'mailto:Melissa@ThePopsOrchestra.org', { extras: list('donate_legacy_extras'), note: t('donate_legacy_note') })
          ]
        }),
        block('contact', { layout: 'bar' }, { closing: t('donate_questions_heading'), body: t('donate_questions_body'), phone: t('donate_questions_phone') }),
        block('smallPrint', {}, { text: t('donate_legal_notice') })
      ]
    }
  }
}
