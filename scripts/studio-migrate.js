import { pageCopy } from '../lib/page-content/copy.ts'
import { emptyDocument, newBlock, newId, parseDocument, publishProblems } from '../lib/studio/document.ts'
import { richFromParagraphs } from '../lib/studio/rich-text.ts'

// Turns a page's stored wording into a Studio draft, so the page can be
// previewed in Studio before it is switched over. Reads what is stored (the
// constants files only fill gaps, exactly as the live pages do).
//
//   DATABASE_URL=postgresql://…localhost… npm run studio:migrate -- donate bubbles-bash          # dry run: print, write nothing
//   DATABASE_URL=… npm run studio:migrate -- donate --write                                      # save the draft
//
// --write refuses any database not on this machine unless --allow-remote is
// given, and refuses to replace a draft that already exists unless --force is.

const args = process.argv.slice(2)
const flags = new Set(args.filter((a) => a.startsWith('--')))
const slugs = args.filter((a) => !a.startsWith('--'))

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

/** "Saturday, January 30, 2027" → "2027-01-30" */
function parseDate(text) {
  const m = /(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s+(\d{4})/i.exec(text)
  if (!m) return ''
  return `${m[3]}-${String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, '0')}-${m[2].padStart(2, '0')}`
}

/** "5:00 – 8:00 p.m." → { start: "17:00", end: "20:00" }; one meridiem covers both times when only the end has it. */
function parseTimes(text) {
  const m = /(\d{1,2}):(\d{2})\s*([ap])?\.?m?\.?\s*[–-]\s*(\d{1,2}):(\d{2})\s*([ap])\.?m\.?/i.exec(text)
  if (!m) return { start: '', end: '' }
  const to24 = (h, half) => String((+h % 12) + (half.toLowerCase() === 'p' ? 12 : 0)).padStart(2, '0')
  return { start: `${to24(m[1], m[3] || m[6])}:${m[2]}`, end: `${to24(m[4], m[6])}:${m[5]}` }
}

const NUMBER_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

/** "Exclusive opportunity — one available" → "1", "Two sponsorship opportunities" → "2"; no number → "none" (no limit). */
function parseLimit(text) {
  const t = (text || '').toLowerCase()
  const digit = /\b(\d{1,2})\b/.exec(t)
  if (digit && +digit[1] >= 1 && +digit[1] <= 10) return digit[1]
  const word = NUMBER_WORDS.findIndex((w) => new RegExp(`\\b${w}\\b`).test(t))
  if (word >= 0) return String(word + 1)
  return /exclusive/.test(t) ? '1' : 'none'
}

/** "Generously Sponsored by Amy Schachter" → the wording once for the block, the name per level. */
function splitCredits(credits) {
  const filled = credits.filter(Boolean)
  const match = (c) => /^(generously sponsored by)\s+(.+)$/i.exec(c)
  if (!filled.length || !filled.every(match)) return { prefix: 'Generously sponsored by', names: credits }
  return { prefix: match(filled[0])[1], names: credits.map((c) => (c ? match(c)[2] : '')) }
}

const block = (type, variant, content, extra = {}) => {
  const b = newBlock(type, variant)
  Object.assign(b.content, content)
  return Object.assign(b, extra)
}
const item = (fields) => ({ id: newId(), ...fields })
const link = (label, href) => ({ label, href })

/* ── Bubbles Bash ─────────────────────────────────────── */
async function bubblesBash(content) {
  const { pageContent } = await import('../lib/constants/page-content/bubbles-bash.ts')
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

/* ── Donate ───────────────────────────────────────────── */
async function donate(content) {
  const { pageContent } = await import('../lib/constants/page-content/donate.ts')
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

const MIGRATIONS = { 'bubbles-bash': bubblesBash, donate }

/* ── Run ──────────────────────────────────────────────── */
if (!slugs.length || slugs.some((s) => !MIGRATIONS[s])) {
  console.error(`Usage: npm run studio:migrate -- <${Object.keys(MIGRATIONS).join('|')}>… [--write] [--force] [--allow-remote]`)
  process.exit(1)
}
if (!process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL to the database to read (and, with --write, to write). This script never loads .env on its own.')
  process.exit(1)
}
const host = new URL(process.env.DATABASE_URL).hostname
const local = ['localhost', '127.0.0.1', '::1'].includes(host)
if (flags.has('--write') && !local && !flags.has('--allow-remote')) {
  console.error(`Refusing to write to ${host}: it isn't on this machine. Add --allow-remote only when you mean to.`)
  process.exit(1)
}

const { default: prisma } = await import('../prisma/client.ts')
console.log(`Database: ${host}${flags.has('--write') ? '' : ' (dry run: nothing is written)'}\n`)

let failed = false
for (const slug of slugs) {
  const row = await prisma.page.findUnique({ where: { slug } })
  if (!row) {
    console.error(`✗ ${slug}: no Page row; nothing to migrate`)
    failed = true
    continue
  }
  const { title, path, doc } = await MIGRATIONS[slug](row.content)
  const parsed = parseDocument(doc)
  if (!parsed.ok) {
    console.error(`✗ ${slug}: the draft would not save:\n  ${parsed.issues.join('\n  ')}`)
    failed = true
    continue
  }
  const problems = publishProblems(parsed.doc)
  console.log(`${slug} → ${path}: ${parsed.doc.blocks.length} blocks (${parsed.doc.blocks.map((b) => b.type).join(', ')})`)
  for (const p of problems) console.log(`  ${p.severity === 'error' ? 'would block publishing' : 'note'}: ${p.message}`)
  if (flags.has('--json')) console.log(JSON.stringify(parsed.doc, null, 2))

  if (!flags.has('--write')) continue
  if (row.draft && !flags.has('--force')) {
    console.error(`  ✗ ${slug} already has a Studio draft; add --force to replace it`)
    failed = true
    continue
  }
  await prisma.$transaction([
    prisma.page.update({
      where: { slug },
      data: { path, title, draft: parsed.doc, draftRevision: { increment: 1 }, draftUpdatedAt: new Date(), draftUpdatedBy: 'studio-migrate' }
    }),
    prisma.pageVersion.create({ data: { pageId: row.id, document: parsed.doc, note: 'Migrated from page content', createdBy: 'studio-migrate' } })
  ])
  console.log(`  ✓ saved as the draft (the live page is unchanged)`)
}
await prisma.$disconnect()
process.exit(failed ? 1 : 0)
