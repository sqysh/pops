import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block, item, link } from './helpers.js'

/* ── Sponsorship opportunities ────────────────────────── */
export async function sponsorshipOpportunities(content) {
  const { pageContent } = await import('../../lib/constants/page-content/sponsorship-opportunities.ts')
  const { t } = pageCopy(content, pageContent)
  const n6 = [1, 2, 3, 4, 5, 6]
  // the icons were chosen in the page's code; Studio makes them changeable
  const statIcons = ['users', 'trending', 'eye', 'users', 'music', 'award']
  const benefitIcons = ['users', 'award', 'trending', 'eye', 'calendar', 'music']
  const categories = ['print', 'online', 'tickets'].map((key) => ({ key, label: t(`sponsorship_category_${key}_label`) }))
  // tier 6, the musician chair, is print only and has no "Tier" label
  const chair = 6
  // each category's lines, under the category as a heading line ("Print:")
  const benefits = (n) =>
    (n === chair ? categories.filter((c) => c.key === 'print') : categories).flatMap(({ key, label }) => {
      const lines = [1, 2, 3, 4].map((i) => t(`sponsorship_tier_${n}_${key}_${i}`).trim()).filter(Boolean)
      return lines.length ? [`${label}:`, ...lines] : []
    })

  return {
    title: 'Sponsorship Opportunities',
    path: '/sponsorship-opportunities',
    doc: {
      ...emptyDocument('pops'),
      seo: {
        title: 'Sponsorship Opportunities',
        description: 'Sponsor a concert, a musician chair or an event with The Pops Orchestra and support live music in Sarasota and Bradenton.',
        image: null
      },
      blocks: [
        block('pageHeader', { background: 'plain' }, {
          crumb: t('sponsorship_breadcrumb'),
          eyebrow: t('sponsorship_eyebrow'),
          heading: t('sponsorship_heading'),
          description: t('sponsorship_season')
        }),
        block('stats', { style: 'cards' }, {
          heading: t('sponsorship_stats_heading'),
          items: n6.map((n, i) => item({ icon: statIcons[i], value: t(`sponsorship_stat_${n}_number`), label: t(`sponsorship_stat_${n}_label`), note: '' }))
        }),
        block('tiers', { style: 'cards' }, {
          heading: t('sponsorship_tiers_heading'),
          creditPrefix: 'Generously sponsored by',
          levels: n6.map((n) =>
            item({
              label: n === chair ? '' : t('sponsorship_tier_label', { number: n }),
              name: t(`sponsorship_tier_${n}_title`),
              price: t(`sponsorship_tier_${n}_price`),
              limit: 'none',
              availability: '',
              sponsors: [],
              description: t(`sponsorship_tier_${n}_description`),
              benefits: benefits(n)
            })
          )
        }),
        block('features', { layout: 'cards', columns: 'two' }, {
          heading: t('sponsorship_benefits_heading'),
          items: n6.map((n, i) => item({ icon: benefitIcons[i], title: t(`sponsorship_benefit_${n}_title`), text: t(`sponsorship_benefit_${n}_description`) })),
          note: t('sponsorship_additional_text')
        }),
        block('contact', { layout: 'columns' }, {
          closing: t('sponsorship_contact_heading'),
          label: t('sponsorship_contact_label'),
          name: t('sponsorship_contact_name'),
          role: t('sponsorship_contact_title'),
          email: t('sponsorship_contact_email'),
          phone: t('sponsorship_contact_phone_1'),
          phone2: t('sponsorship_contact_phone_2'),
          address: t('sponsorship_contact_address'),
          body: t('sponsorship_contact_intro'),
          button: link(t('sponsorship_contact_button'), '/contact')
        })
      ]
    }
  }
}
