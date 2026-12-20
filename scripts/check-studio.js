import { BLOCKS, BLOCK_GROUPS } from '../lib/studio/registry.ts'
import { blockingProblems, emptyDocument, newBlock, newListItem, parseDocument, publishProblems, readDocument, sameDocument } from '../lib/studio/document.ts'
import { accentColors, contrast } from '../lib/studio/accent.ts'
import { clockTime, longDate, timeRange } from '../lib/studio/format.ts'
import { levelStatus } from '../lib/studio/sponsors.ts'
import { RESERVED_ADDRESSES, addressFromTitle, addressProblem } from '../lib/studio/address.ts'
import { readdirSync } from 'node:fs'
import { hasContent, withoutEmptyItems } from '../lib/studio/fields.ts'
import { richFromParagraphs } from '../lib/studio/rich-text.ts'
import { eventListing } from '../lib/studio/event-listing.ts'
import { takeDownOptions } from '../lib/studio/publishing.ts'
import { MIGRATIONS } from './studio-migrate/index.js'
import { defaultFooterMenu, defaultHeaderMenu, footerMenuSchema, headerBreakpoint, headerMenuSchema, headerMenuWidth, isActiveHref, linkLabel, menuProblems, shownHeader } from '../lib/studio/menus.ts'
import { canMoveHeaderLink, moveFooterLink, moveHeaderLink } from '../lib/studio/menu-operations.ts'

// The rules every Studio page relies on: the editor saves through parseDocument,
// the public site renders through readDocument, and publishing goes through
// publishProblems. Run before a deploy:  npm run check:studio

let failures = 0
let passes = 0
const heading = (title) => console.log(`\n${title}`)
/** Quiet unless it fails; used where one rule is checked many times (every block, every layout). */
const check = (ok, message) => {
  if (ok) return passes++
  failures++
  console.error(`  ✗ ${message}`)
}
/** One named rule, printed with its result. */
const rule = (ok, message) => {
  console.log(`  ${ok ? '✓' : '✗'} ${message}`)
  if (ok) passes++
  else failures++
}
const doc = (blocks, extra = {}) => ({ ...emptyDocument(), ...extra, blocks })
const messages = (d) => publishProblems(d).map((p) => p.message)

heading('Registry')
const grouped = BLOCK_GROUPS.flatMap((g) => g.types)
for (const type of Object.keys(BLOCKS)) check(grouped.filter((t) => t === type).length === 1, `${type} must appear once in BLOCK_GROUPS`)
for (const type of grouped) check(BLOCKS[type], `BLOCK_GROUPS names unknown block type "${type}"`)
rule(!failures, `all ${Object.keys(BLOCKS).length} block types are in the add-block menu exactly once`)

let layouts = 0
const before = failures
for (const def of Object.values(BLOCKS)) {
  const combos = def.variants.reduce((acc, g) => acc.flatMap((v) => g.options.map(([value]) => ({ ...v, [g.key]: value }))), [{}])
  for (const variant of combos) {
    const result = parseDocument(doc([newBlock(def.type, variant)]))
    check(result.ok, `new ${def.type} ${JSON.stringify(variant)} must be valid: ${result.ok ? '' : result.issues.join('; ')}`)
    layouts++
  }
  for (const f of def.fields) if (f.kind === 'list') check(newListItem(def.type, f.key).id, `${def.type}.${f.key} items need ids`)
}
rule(failures === before, `a new block is valid in every layout (${layouts} combinations), and new list items get ids`)

heading('Saving refuses')
const hero = newBlock('hero')
const refuse = (label, d) => rule(!parseDocument(d).ok, label)
refuse('an unknown block type', doc([{ ...hero, type: 'marquee' }]))
refuse('a script link', doc([{ ...hero, content: { ...hero.content, primary: { label: 'Go', href: 'javascript:alert(1)' } } }]))
refuse('an inline data image', doc([{ ...hero, content: { ...hero.content, image: { src: 'data:image/png;base64,AAAA', alt: '' } } }]))
refuse('text over its limit', doc([{ ...hero, content: { ...hero.content, heading: 'x'.repeat(65) } }]))
refuse('a layout the block does not offer', doc([{ ...hero, variant: { layout: 'diagonal' } }]))
refuse('two blocks with one id', doc([hero, { ...newBlock('cta'), id: hero.id }]))
refuse('raw HTML in rich text', doc([{ ...newBlock('richText'), content: { heading: '', body: '<p>hi</p>' } }]))
refuse('an invalid page color', doc([hero], { accent: 'red' }))
refuse('two sections with one name', doc([{ ...hero, anchor: 'details' }, { ...newBlock('cta'), anchor: 'details' }]))
refuse('a section name with spaces or capitals', doc([{ ...hero, anchor: 'Event Details' }]))

heading('Reading stored pages')
const older = parseDocument(doc([{ id: 'a1', type: 'cta', content: { heading: 'Give', stray: 'x' } }]))
rule(older.ok && older.doc.blocks[0].content.body === '' && !('stray' in older.doc.blocks[0].content), 'fields added later fill in with defaults; unknown fields are dropped')

const salvaged = readDocument(doc([hero, { id: 'b2', type: 'marquee' }, newBlock('divider')]))
rule(salvaged.doc?.blocks.length === 2 && salvaged.dropped.length === 1, 'one damaged block is left out and the rest of the page still renders')
rule(salvaged.dropped[0]?.type === 'marquee' && salvaged.dropped[0]?.id === 'b2', 'the block left out is reported by its type and id, for the editor’s notice and the log')

heading('Publishing')
rule(messages(doc([newBlock('hero')])).includes('Hero: heading is empty.'), 'a blank required heading blocks publishing')
rule(!messages(doc([newBlock('hero', { layout: 'type' })])).some((m) => m.includes('photo')), 'a text-only hero does not need a photo')
rule(messages(doc([newBlock('hero', { layout: 'bleed' })])).some((m) => m.includes('photo is empty')), 'a full-photo hero needs a photo')
rule(blockingProblems(doc([{ ...newBlock('hero'), hidden: true }])).length === 1, 'hidden blocks are not checked, but a page needs one visible block')
rule(messages(doc([newBlock('people', { source: 'live' })])).every((m) => !m.includes('person')), 'a people list read from admin needs no typed people')
const admin = newBlock('tickets')
admin.content.button = { label: 'Buy', href: 'https://app.getcuebox.com/o/123/shows' }
rule(messages(doc([admin])).some((m) => m.includes('CueBox admin')), 'a CueBox admin link is caught before publishing')
const tiered = newBlock('tickets')
tiered.content.heading = 'Tickets'
tiered.content.tiers = [{ ...tiered.content.tiers[0], name: 'Adult', price: '$40' }, newListItem('tickets', 'tiers')]
rule(!messages(doc([tiered])).some((m) => m.includes('Ticket type 2')), 'a list item left empty isn’t checked: it isn’t drawn on the page')
rule(messages(doc([newBlock('tickets')])).some((m) => m.includes('add at least 1 ticket type')), 'empty items don’t count toward a list’s minimum')

heading('Page color')
for (const [hex, bg] of [['#1b1f5c', '#000000'], ['#ffd200', '#ffffff'], ['#d4af37', '#040608']]) {
  const c = accentColors(hex, bg)
  rule(contrast(c.accent, bg) >= 3 && contrast(c.text, bg) >= 4.5, `${hex} on ${bg} stays readable (fill ${contrast(c.accent, bg).toFixed(1)}:1, text ${contrast(c.text, bg).toFixed(1)}:1)`)
}
const tinted = doc([{ ...newBlock('divider') }], { accent: '#1b1f5c' })
rule(publishProblems(tinted).some((p) => p.severity === 'note') && blockingProblems(tinted).length === 0, 'an adjusted page color is a note, never a reason to block publishing')

heading('Empty blocks')
rule(!hasContent(BLOCKS.richText.fields, newBlock('richText').content), 'a Text block just added is empty')
rule(!hasContent(BLOCKS.funds.fields, newBlock('funds').content), 'a Ways to give block just added is empty, though its first card has a color chosen')
rule(!hasContent(BLOCKS.tiers.fields, newBlock('tiers').content), 'a Sponsorships block just added is empty, though each level has a limit chosen')
rule(hasContent(BLOCKS.richText.fields, { ...newBlock('richText').content, heading: 'Hello' }), 'a heading counts as content')
rule(hasContent(BLOCKS.richText.fields, { ...newBlock('richText').content, body: richFromParagraphs(['Some words']) }), 'words in the text box count')
const funds = newBlock('funds').content
rule(hasContent(BLOCKS.funds.fields, { ...funds, cards: [{ ...funds.cards[0], title: 'General fund' }] }), 'a card with a title counts')
rule(!hasContent(BLOCKS.richText.fields, { ...newBlock('richText').content, heading: '   ' }), 'spaces alone don’t count')
const shown = withoutEmptyItems(BLOCKS.tickets.fields, tiered.content)
rule(shown.tiers.length === 1 && shown.tiers[0].name === 'Adult' && tiered.content.tiers.length === 2, 'the page leaves out a list item nobody filled in, without changing the draft')

heading('New page addresses')
const taken = new Set(['summer-gala'])
rule(addressFromTitle('Summer Gala 2027!') === 'summer-gala-2027', '“Summer Gala 2027!” becomes /summer-gala-2027')
rule(addressFromTitle('Rock & Roll Café') === 'rock-and-roll-cafe', 'accents are dropped and & becomes “and”')
rule(addressFromTitle('  —  ') === '', 'a title with no letters gives no address')
rule(addressProblem('summer-gala-2027', taken) === null, 'a free, well-formed address is accepted')
rule(!!addressProblem('donate', taken), 'an address the site already uses is refused')
rule(!!addressProblem('summer-gala', taken), 'an address another page has is refused')
rule(!!addressProblem('Summer_Gala', taken) && !!addressProblem('a--b', taken) && !!addressProblem('-a', taken), 'capitals, underscores and stray dashes are refused')
rule(!!addressProblem('x'.repeat(61), taken), 'an address over 60 characters is refused')
rule(/in the Trash/.test(addressProblem('old-gala', new Set(['old-gala']), new Set(['old-gala'])) ?? ''), 'an address kept by a page in the Trash says so')
const folders = readdirSync(new URL('../app/(public)/', import.meta.url), { withFileTypes: true })
  // private folders (_x), route groups ((x)) and dynamic routes ([x]) aren't addresses
  .filter((d) => d.isDirectory() && !/^[_([]/.test(d.name))
  .map((d) => d.name)
const unreserved = folders.filter((f) => !RESERVED_ADDRESSES.includes(f))
rule(unreserved.length === 0, 'every page folder in app/(public) is a reserved address' + (unreserved.length ? ` (add ${unreserved.join(', ')} to RESERVED_ADDRESSES)` : ''))

heading('Sponsorship levels')
const prefix = 'Generously sponsored by'
rule(!levelStatus({ limit: 'none', sponsors: ['A', 'B', 'C'] }, prefix).soldOut, 'a level with no limit never sells out')
rule(levelStatus({ limit: '1', sponsors: ['Amy'] }, prefix).soldOut, 'a one-spot level with a sponsor is sold out')
rule(!levelStatus({ limit: '2', sponsors: ['Amy', ' '] }, prefix).soldOut, 'a two-spot level with one sponsor still takes another (blank lines don’t count)')
rule(levelStatus({ limit: '2', sponsors: ['Amy', 'Bob'] }, prefix).credit === 'Generously sponsored by Amy and Bob', 'two sponsors read “Amy and Bob”')
rule(levelStatus({ limit: 'none', sponsors: [] }, prefix).credit === '', 'no sponsors, no credit line')

heading('Dates and times (the site writes them as “5:00 – 8:00 p.m.”)')
rule(longDate('2027-01-30') === 'Saturday, January 30, 2027', 'a date reads “Saturday, January 30, 2027”')
rule(timeRange('17:00', '20:00') === '5:00 – 8:00 p.m.', 'an evening range names p.m. once: “5:00 – 8:00 p.m.”')
rule(timeRange('11:30', '13:00') === '11:30 a.m. – 1:00 p.m.', 'a range across noon names both halves')
rule(timeRange('19:30', '19:30') === '7:30 p.m.', 'an end the same as the start shows just the start')
rule(clockTime('00:15') === '12:15 a.m.' && clockTime('12:00') === '12:00 p.m.', 'midnight and noon come out right')
rule(longDate('2027-02-30x') === '' && timeRange('') === '', 'a malformed date or time is left blank instead of guessed')

heading('Publishing')
const live = doc([newBlock('richText')])
// every object's keys in the opposite order, as the database may hand them back
const flip = (v) => (Array.isArray(v) ? v.map(flip) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).reverse().map(([k, x]) => [k, flip(x)])) : v)
rule(JSON.stringify(flip(live)) !== JSON.stringify(live) && sameDocument(live, flip(live)), 'the same page with its fields in another order counts as unchanged (the editor shows “Published”)')
rule(!sameDocument(live, doc([{ ...live.blocks[0], hidden: true }])), 'hiding a block counts as a change (the editor offers “Update”)')
rule(!sameDocument(live, null), 'a page that was never published always has something to publish')
const created = takeDownOptions('summer-gala', false)
rule(created.offline && !created.oldPage, 'a page made in Studio can go offline, and has no old page to go back to')
const donate = takeDownOptions('donate', true)
rule(!donate.offline && donate.oldPage, 'Donate can’t go offline, only back to its old page')
const bash = takeDownOptions('bubbles-bash', true)
rule(bash.offline && bash.oldPage, 'Bubbles Bash can go offline (its switch in Settings did that) or back to its old page')
const concertsPage = takeDownOptions('concerts', true)
rule(concertsPage.offline && concertsPage.oldPage && /coming soon/.test(concertsPage.offlineShows), 'Concerts can go offline, showing its “coming soon” screen as its switch in Settings did, or back to its old page')
rule(bash.offlineShows.includes('page not found'), 'Bubbles Bash offline is “page not found”, as before')
const camp = takeDownOptions('camp-application', true)
rule(camp.offline && camp.oldPage && camp.offlineShows.includes('page not found'), 'Camp Application can go offline (“page not found”, like Bubbles Bash), replacing its switch in Settings')

heading('Event listing (search engines’ event results)')
const details = newBlock('eventDetails')
Object.assign(details.content, { date: '2027-01-30', start: '17:00', end: '20:00', venue: 'The Pops’ Living Room', address: '1 Main St', body: richFromParagraphs(['An evening of   music.']) })
const header = newBlock('eventHero')
Object.assign(header.content, { title: 'Bubbles Bash 2027', primary: { label: 'Get Tickets', href: 'https://thepopsorchestra.app.getcuebox.com/o/1/shows/2' } })
const listing = eventListing(doc([header, details]), 'Bubbles Bash')
rule(listing?.startDate === '2027-01-30T17:00:00' && listing?.endDate === '2027-01-30T20:00:00', 'the event runs from its start to its end time on its date')
rule(listing?.name === 'Bubbles Bash 2027' && listing?.description === 'An evening of music.', 'it is named by its event header and described by its details')
rule(listing?.ticketUrl.startsWith('https://thepopsorchestra.'), 'tickets come from the header’s button when it leads off the site')
const noEnd = eventListing(doc([{ ...details, content: { ...details.content, end: '' } }]), 'Gala')
rule(noEnd?.name === 'Gala' && noEnd?.endDate === null, 'without an event header it takes the page’s title, and without an end time it gives none')
rule(eventListing(doc([{ ...details, hidden: true }]), 'Gala') === null && eventListing(doc([newBlock('richText')]), 'Gala') === null, 'a page with no visible event details isn’t listed')
const onSite = newBlock('eventHero')
Object.assign(onSite.content, { primary: { label: 'Details', href: '#details' } })
rule(eventListing(doc([onSite, details]), 'Gala')?.ticketUrl === '', 'a header button that stays on the page isn’t taken for a ticket link')

heading('Page migrations (from the default wording, as for a page nobody has edited)')
for (const [slug, migrate] of Object.entries(MIGRATIONS)) {
  const { path, doc: draft } = await migrate([], { updatedAt: new Date('2026-12-01T12:00:00Z') })
  const parsed = parseDocument(draft)
  rule(parsed.ok && !blockingProblems(parsed.doc).length && path === (slug === 'home' ? '/' : `/${slug}`), `${slug} becomes a draft that saves and could be published as it is`)
}

heading('Menus')
const menuNavWords = { nav_home: 'Home', nav_concerts: 'Concerts', nav_sundays_at_neel: 'Sundays@Neel', nav_education: 'Education', nav_venues: 'Venues', nav_about: 'About', nav_support: 'Support', nav_more: 'More' }
const menuHeader = defaultHeaderMenu((id) => menuNavWords[id] ?? id)
rule(menuHeader.map((i) => i.href || i.label).join(' ') === '/ /concerts /sundays-at-neel /bubbles-bash Education /venues About Support More', 'the header starts as today’s menu, every switchable link included')
rule(menuHeader.map((i) => i.children.length).join('') === '000030533', 'its dropdowns hold today’s links: 3 in Education, 5 in About, 3 each in Support and More')
const menuBash = menuHeader.find((i) => i.href === '/bubbles-bash')
rule(menuBash.gold && linkLabel(menuBash, { '/bubbles-bash': 'Bubbles Bash 2027' }) === 'Bubbles Bash 2027', 'Bubbles Bash is gold and takes the event’s name')
const menuFooterWords = { footer_season_link_2_text: 'Season Packages', footer_season_link_2_url: '/subscriptions', footer_involved_link_3_text: 'Support', footer_involved_link_3_url: '/support', footer_season_title: 'Season' }
const menuFooter = defaultFooterMenu((id) => menuFooterWords[id] ?? '')
rule(menuFooter[1].links[0].href === '/concerts' && menuFooter[2].links[0].href === '/donate', 'footer links saved with a redirecting address point straight at the page')
rule(menuFooter[1].links.at(-1).href === '/bubbles-bash' && menuFooter[1].links.at(-1).gold, 'Bubbles Bash ends the season column, in gold')

const menuShown = shownHeader(menuHeader, ['/concerts', '/bubbles-bash', '/student-performers', '/student-scholarships', '/camp-application'])
rule(!menuShown.some((i) => ['/concerts', '/bubbles-bash'].includes(i.href)), 'links to pages that aren’t live are left out')
rule(!menuShown.some((i) => i.label === 'Education'), 'a dropdown with every link left out is left out too')
rule(isActiveHref('/concerts/abc', '/concerts') && !isActiveHref('/concertsx', '/concerts') && !isActiveHref('/about', '/'), 'a link is current on its page and the pages inside it; Home only on itself')

const menuToday = ['Home', 'Concerts', 'Sundays@Neel', 'Bubbles Bash 2027', 'Education', 'Venues', 'About', 'Support', 'More']
rule(Math.abs(headerMenuWidth(menuToday) - 923) <= 5 && headerBreakpoint(menuToday) === 1315, 'today’s top row is about 923px and shows from 1315px, as it does now')
rule(headerBreakpoint([...menuToday, 'Summer Gala', 'Tickets']) === 1590 && headerBreakpoint(Array(12).fill('A much longer link name')) === 'never', 'a longer top row shows from a wider screen, or never')

rule(menuProblems('header', [{ id: 'a', label: 'Tickets', href: '', gold: false, children: [] }]).length === 1, 'a link with no address stops the menu saving')
rule(/no links under it/.test(menuProblems('header', [{ id: 'a', label: 'Education', href: '', gold: false, children: [] }])[0] ?? ''), 'an emptied dropdown says what to do')
rule(!headerMenuSchema.safeParse([{ id: 'a', label: 'X', href: 'javascript:alert(1)', gold: false, children: [] }]).success, 'a menu link can’t be script')
rule(!footerMenuSchema.safeParse(menuFooter.slice(0, 2)).success, 'the footer keeps its three columns')

const menuMoved = moveHeaderLink(menuHeader, 'venues', { parent: 'about', index: 0 })
rule(menuMoved.find((i) => i.id === 'about').children[0].id === 'venues' && !menuMoved.some((i) => i.id === 'venues'), 'a link moves into a dropdown')
rule(!canMoveHeaderLink(menuHeader, 'about', { parent: 'support', index: 0 }), 'a dropdown can’t go inside another')
const menuAcross = moveFooterLink(menuFooter, menuFooter[1].links[0].id, { column: menuFooter[0].id, index: 0 })
rule(menuAcross[0].links[0].href === '/concerts' && menuAcross[1].links.length === menuFooter[1].links.length - 1, 'a footer link moves to another column')

if (failures) {
  console.error(`\n${failures} Studio check${failures === 1 ? '' : 's'} failed.`)
  process.exit(1)
}
console.log(`\nAll Studio checks passed (${passes} checks).`)
