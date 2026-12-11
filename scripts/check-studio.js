import { BLOCKS, BLOCK_GROUPS } from '../lib/studio/registry.ts'
import { blockingProblems, emptyDocument, newBlock, newListItem, parseDocument, publishProblems, readDocument } from '../lib/studio/document.ts'
import { accentColors, contrast } from '../lib/studio/accent.ts'
import { clockTime, longDate, timeRange } from '../lib/studio/format.ts'
import { levelStatus } from '../lib/studio/sponsors.ts'
import { hasContent } from '../lib/studio/fields.ts'
import { richFromParagraphs } from '../lib/studio/rich-text.ts'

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

heading('Publishing')
rule(messages(doc([newBlock('hero')])).includes('Hero: heading is empty.'), 'a blank required heading blocks publishing')
rule(!messages(doc([newBlock('hero', { layout: 'type' })])).some((m) => m.includes('photo')), 'a text-only hero does not need a photo')
rule(messages(doc([newBlock('hero', { layout: 'bleed' })])).some((m) => m.includes('photo is empty')), 'a full-photo hero needs a photo')
rule(blockingProblems(doc([{ ...newBlock('hero'), hidden: true }])).length === 1, 'hidden blocks are not checked, but a page needs one visible block')
rule(messages(doc([newBlock('people', { source: 'live' })])).every((m) => !m.includes('person')), 'a people list read from admin needs no typed people')
const admin = newBlock('tickets')
admin.content.button = { label: 'Buy', href: 'https://app.getcuebox.com/o/123/shows' }
rule(messages(doc([admin])).some((m) => m.includes('CueBox admin')), 'a CueBox admin link is caught before publishing')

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
rule(clockTime('00:15') === '12:15 a.m.' && clockTime('12:00') === '12:00 p.m.', 'midnight and noon come out right')
rule(longDate('2027-02-30x') === '' && timeRange('') === '', 'a malformed date or time is left blank instead of guessed')

if (failures) {
  console.error(`\n${failures} Studio check${failures === 1 ? '' : 's'} failed.`)
  process.exit(1)
}
console.log(`\nAll Studio checks passed (${passes} checks).`)
