import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block, item, link } from './helpers.js'

/* ── Advertise with us ────────────────────────────────── */
export async function advertiseWithUs(content) {
  const { pageContent } = await import('../../lib/constants/page-content/advertise-with-us.ts')
  const { t } = pageCopy(content, pageContent)
  const benefits = ['reach', 'recognition', 'alignment', 'visibility', 'special_invitations', 'who_benefits']
  const stats = ['concert_attendees', 'mailchimp', 'email_open_rate', 'social_followers', 'social_subscribers']
  const rows = (size, count) =>
    Array.from({ length: count }, (_, i) => ({
      label: t(`advertise_rate_${size}_${i + 1}_name`),
      note: t(`advertise_rate_${size}_${i + 1}_spec`),
      amount: t(`advertise_rate_${size}_${i + 1}_price`)
    }))

  return {
    title: 'Advertise With Us',
    path: '/advertise-with-us',
    doc: {
      ...emptyDocument('pops'),
      seo: { title: 'Advertise With Us', description: 'Advertise your business with The Pops Orchestra and reach concertgoers across Sarasota and Bradenton.', image: null },
      blocks: [
        block('pageHeader', { background: 'plain' }, {
          crumb: t('advertise_hero_breadcrumb'),
          eyebrow: t('advertise_hero_eyebrow'),
          heading: t('advertise_hero_heading'),
          description: t('advertise_main_heading')
        }),
        // the benefits and the numbers share a row, two thirds and one third
        block('features', { layout: 'simple', columns: 'one', width: 'wide' }, {
          heading: t('advertise_benefits_heading'),
          items: benefits.map((key) => item({ icon: '', title: t(`advertise_benefit_${key}_heading`), text: t(`advertise_benefit_${key}_description`) }))
        }),
        block('stats', { style: 'list', width: 'narrow' }, {
          heading: t('advertise_stats_heading'),
          items: stats.map((key) => item({ icon: '', value: t(`advertise_stat_${key}_value`), label: t(`advertise_stat_${key}_label`), note: '' })),
          boxHeading: t('advertise_program_book_heading'),
          boxText: t('advertise_program_book_description'),
          // the rate card and the payment link were written into the page's code; Studio makes them changeable
          boxLink: link(t('advertise_program_book_download_label'), '/pdf/advertising.pdf')
        }),
        block('rates', {}, {
          heading: t('advertise_rates_heading'),
          groups: [
            item({ title: t('advertise_rates_full_page_heading'), column: 'new', rows: rows('full', 4) }),
            item({ title: t('advertise_rates_half_page_heading'), column: 'new', rows: rows('half', 1) }),
            item({ title: t('advertise_rates_quarter_page_heading'), column: 'below', rows: rows('quarter', 2) })
          ],
          notesHeading: t('advertise_artwork_heading'),
          notes: [1, 2, 3].map((n) => t(`advertise_artwork_spec_${n}`)).filter(Boolean),
          footnotes: [t('advertise_rates_footnote_1'), t('advertise_rates_footnote_2')].filter(Boolean)
        }),
        block('cta', { style: 'card' }, {
          heading: t('advertise_cta_heading'),
          body: t('advertise_cta_description'),
          primary: link(t('advertise_cta_button_label'), 'https://thepopsorchestra.app.getcuebox.com/o/21NL0B8D/donate/VCC335D5'),
          secondary: link(t('advertise_cta_secondary_label'), '/contact')
        })
      ]
    }
  }
}
