import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument, newBlock } from '../../lib/studio/document.ts'
import { richFromParagraphs } from '../../lib/studio/rich-text.ts'
import { block, item, link, parseDate, parseLimit, parseTimes, splitCredits } from './helpers.js'

/* ── Bubbles Bash ─────────────────────────────────────── */
export async function bubblesBash(content) {
  const { pageContent } = await import('../../lib/constants/page-content/bubbles-bash.ts')
  const { t, list } = pageCopy(content, pageContent)
  const ticketUrl = t('bash_ticket_url')
  const supportUrl = t('bash_support_url')
  const { start, end } = parseTimes(t('bash_time'))
  const date = parseDate(t('bash_date'))
  const levels = [1, 2, 3].map((n) => ({ n, credit: t(`bash_level_${n}_credit`) }))
  const underwriters = [1, 2, 3, 4].map((n) => ({ n, credit: t(`bash_underwriter_${n}_credit`) }))
  const levelCredits = splitCredits(levels.map((l) => l.credit))
  const underwriterCredits = splitCredits(underwriters.map((u) => u.credit))

  return {
    title: 'Bubbles Bash',
    path: '/bubbles-bash',
    doc: {
      ...emptyDocument('gala'),
      seo: { title: 'Bubbles Bash', description: 'A sit-down fundraising dinner with The Pops Orchestra of Bradenton and Sarasota. Tickets, sponsorships and underwriting.', image: null },
      blocks: [
        block(
          'eventHero',
          { background: 'video', align: 'center' },
          {
            title: t('bash_title'),
            date,
            primary: link(t('bash_ticket_button'), ticketUrl),
            secondary: link(t('bash_hero_sponsor_button'), '#support'),
            video: { src: '/videos/bubbles.mp4', poster: '' }
          },
          { decor: { ...newBlock('eventHero').decor, scrollCue: { label: t('bash_scroll_label') } } }
        ),
        block(
          'eventDetails',
          { layout: 'invitation', links: 'hide' },
          { heading: t('bash_title'), body: richFromParagraphs(list('bash_description')), date, start, end, venue: t('bash_venue_name'), address: t('bash_venue_address') },
          { anchor: 'details', decor: { ...newBlock('divider').decor, ambient: 'bubbles', flourish: { kind: 'star', place: 'both' } } }
        ),
        block(
          'tickets',
          { layout: 'cards' },
          {
            heading: t('bash_tickets_heading'),
            tiers: [
              item({ name: t('bash_single_label'), price: t('bash_single_price'), note: '', status: 'available' }),
              item({ name: t('bash_table_label'), price: t('bash_table_price'), note: t('bash_table_note'), status: 'available' })
            ],
            button: link(t('bash_ticket_button'), ticketUrl),
            fine: t('bash_valet')
          },
          { anchor: 'tickets' }
        ),
        block(
          'richText',
          { align: 'center' },
          { heading: t('bash_support_heading'), subheading: t('bash_support_subheading'), body: richFromParagraphs(list('bash_support_intro')) },
          { anchor: 'support' }
        ),
        block('tiers', { style: 'detailed' }, {
          heading: t('bash_levels_heading'),
          href: supportUrl,
          cardButton: t('bash_level_button'),
          creditPrefix: levelCredits.prefix,
          levels: levels.map(({ n }, i) =>
            item({
              name: t(`bash_level_${n}_name`),
              price: t(`bash_level_${n}_price`),
              limit: parseLimit(t(`bash_level_${n}_availability`)),
              availability: t(`bash_level_${n}_availability`),
              sponsors: levelCredits.names[i] ? [levelCredits.names[i]] : [],
              description: t(`bash_level_${n}_description`),
              benefits: list(`bash_level_${n}_benefits`)
            })
          )
        }),
        block('tiers', { style: 'compact' }, {
          heading: t('bash_underwriting_heading'),
          intro: richFromParagraphs([t('bash_underwriting_intro')]),
          href: supportUrl,
          cardButton: t('bash_underwriter_button'),
          creditPrefix: underwriterCredits.prefix,
          levels: underwriters.map(({ n }, i) =>
            item({
              name: t(`bash_underwriter_${n}_name`),
              price: t(`bash_underwriter_${n}_price`),
              // the page gives no count for underwriting; each one is a single opportunity
              limit: '1',
              availability: '',
              sponsors: underwriterCredits.names[i] ? [underwriterCredits.names[i]] : [],
              description: t(`bash_underwriter_${n}_description`),
              benefits: []
            })
          )
        }),
        block('contact', { layout: 'strip' }, { closing: t('bash_closing'), website: t('bash_contact_website'), phone: t('bash_contact_phone') })
      ]
    }
  }
}
