import { defineBlock } from '../define.ts'
import { LIMITS } from '../sponsors.ts'
import { eyebrow, ICONS, intro, heading, optionalHeading, panelWidth } from './shared.ts'

/* Fundraising: ways to give, sponsorship levels, stats. */

export const funds = defineBlock({
  type: 'funds',
  name: 'Ways to give',
  blurb: 'Donation options with a photo, description and their own button.',
  variants: [{ key: 'layout', label: 'Layout', options: [['grid', 'Grid'], ['rows', 'Rows']] }],
  fields: [
    eyebrow,
    optionalHeading(),
    intro,
    {
      key: 'cards', kind: 'list', label: 'Ways to give', itemLabel: 'Way to give', min: 1, max: 8, library: 'photos',
      itemFields: [
        { key: 'color', kind: 'select', label: 'Card color', options: [['accent', 'Page color'], ['violet', 'Violet'], ['sky', 'Sky'], ['amber', 'Amber'], ['emerald', 'Emerald'], ['neutral', 'Neutral']] },
        { key: 'image', kind: 'image', label: 'Photo', optional: true },
        { key: 'label', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
        { key: 'title', kind: 'textarea', label: 'Title', max: 60, placeholder: 'Title', hint: 'Press Enter to break the title onto a second line.' },
        { key: 'description', kind: 'textarea', label: 'Description', max: 600, placeholder: 'What this gift does' },
        { key: 'prices', kind: 'priceRows', label: 'Prices', max: 8, optional: true, hint: 'Each row has a name, an optional note under it, and an amount.' },
        { key: 'extras', kind: 'lines', label: 'Bullet points', max: 8, itemMax: 120, optional: true, placeholder: 'Add a point' },
        { key: 'note', kind: 'textarea', label: 'Note', max: 300, optional: true, placeholder: 'Note (optional)' },
        { key: 'button', kind: 'link', label: 'Button' }
      ]
    },
    { key: 'secureNote', kind: 'text', label: 'Note under web buttons', max: 60, optional: true, placeholder: 'Secure checkout (optional)', hint: 'Shown under each button that opens a web page, not under email buttons.' }
  ]
})

export const tiers = defineBlock({
  type: 'tiers',
  name: 'Sponsorships',
  blurb: 'Sponsor or underwriting levels. Set how many can sponsor each one; a full level stops taking sponsors.',
  variants: [{ key: 'style', label: 'Style', options: [['detailed', 'With benefits'], ['compact', 'Compact'], ['cards', 'Cards']] }],
  fields: [
    eyebrow,
    heading(),
    { key: 'intro', kind: 'rich', label: 'Intro', optional: true, placeholder: 'Why sponsor? (optional)' },
    // the cards style lists what each level includes; it takes no sponsors and links nowhere
    { key: 'href', kind: 'url', label: 'Where the boxes link to', optional: true, hint: 'Every box with spots left links here.', when: (v) => v.style !== 'cards' },
    { key: 'cardButton', kind: 'text', label: 'Text at the bottom of open boxes', max: 30, optional: true, placeholder: 'Become a sponsor', when: (v) => v.style !== 'cards' },
    { key: 'creditPrefix', kind: 'text', label: 'Credit wording', max: 30, placeholder: 'Generously sponsored by', when: (v) => v.style !== 'cards' },
    {
      key: 'levels', kind: 'list', label: 'Levels', itemLabel: 'Level', min: 1, max: 8,
      itemFields: [
        { key: 'label', kind: 'text', label: 'Small label above the name', max: 30, optional: true, placeholder: 'Tier 1 (optional)', when: (v) => v.style === 'cards' },
        { key: 'name', kind: 'text', label: 'Name', max: 40, placeholder: 'Level name' },
        { key: 'price', kind: 'text', label: 'Price', max: 16, placeholder: '$0' },
        { key: 'limit', kind: 'select', label: 'How many can sponsor this level', options: LIMITS, hint: 'With a limit, the box stops taking sponsors once that many names are listed below.', when: (v) => v.style !== 'cards' },
        { key: 'availability', kind: 'text', label: 'Wording about spots', max: 60, optional: true, placeholder: 'Like “Two sponsorship opportunities” (optional)', hint: 'Shown until someone sponsors. Then, with a limit, the box counts down by itself: “Three of four still available”, then “Fully sponsored”.', when: (v) => v.style !== 'cards' },
        { key: 'sponsors', kind: 'lines', label: 'Sponsored by', max: 10, itemMax: 80, optional: true, placeholder: 'A sponsor’s name', hint: 'Just the names, one per line (how many are left is counted for you). Shows “Generously sponsored by …” on the box.', when: (v) => v.style !== 'cards' },
        { key: 'description', kind: 'textarea', label: 'Description', max: 300, optional: true, placeholder: 'Description (optional)' },
        { key: 'benefits', kind: 'lines', label: 'Benefits', max: 15, itemMax: 200, optional: true, placeholder: 'Add a benefit', hint: 'End a line with a colon to make it a small heading, like “Print:”.', when: (v) => v.style !== 'compact' }
      ]
    }
  ]
})

export const rates = defineBlock({
  type: 'rates',
  name: 'Price list',
  blurb: 'Prices in columns, each with a name, a detail and a price, beside notes. Like advertising rates.',
  variants: [],
  fields: [
    heading(140),
    {
      key: 'groups', kind: 'list', label: 'Price groups', itemLabel: 'Group', min: 1, max: 6,
      itemFields: [
        { key: 'title', kind: 'text', label: 'Group name', max: 40, placeholder: 'Full page' },
        { key: 'column', kind: 'select', label: 'Where it goes', options: [['new', 'Starts a new column'], ['below', 'Below the group before']] },
        { key: 'rows', kind: 'priceRows', label: 'Prices', max: 8 }
      ]
    },
    { key: 'notesHeading', kind: 'text', label: 'Notes column: heading', max: 40, optional: true, placeholder: 'Artwork specifications (optional)' },
    { key: 'notes', kind: 'lines', label: 'Notes column: points', max: 8, itemMax: 200, optional: true, placeholder: 'A point' },
    { key: 'footnotes', kind: 'lines', label: 'Notes column: footnotes', max: 4, itemMax: 120, optional: true, placeholder: '*Includes 4 season tickets' }
  ]
})

export const stats = defineBlock({
  type: 'stats',
  name: 'By the numbers',
  blurb: 'Big figures that show impact, like musicians, audiences or scholarships.',
  variants: [{ key: 'style', label: 'Style', options: [['cards', 'Cards'], ['list', 'List'], ['row', 'Plain'], ['photo', 'Over a photo']] }, panelWidth],
  fields: [
    optionalHeading(),
    {
      key: 'items', kind: 'list', label: 'Numbers', itemLabel: 'Number', min: 2, max: 6,
      itemFields: [
        { key: 'icon', kind: 'select', label: 'Icon', options: ICONS, optional: true, when: (v) => v.style === 'cards' },
        { key: 'value', kind: 'text', label: 'Number', max: 10, placeholder: '100' },
        { key: 'label', kind: 'text', label: 'What it counts', max: 40, placeholder: 'What it counts' },
        { key: 'note', kind: 'text', label: 'Note', max: 60, optional: true, placeholder: 'Note (optional)' }
      ]
    },
    { key: 'image', kind: 'image', label: 'Background photo', when: (v) => v.style === 'photo' },
    { key: 'boxHeading', kind: 'text', label: 'Box under the numbers: heading', max: 60, optional: true, placeholder: 'Heading (optional)', when: (v) => v.style === 'list' },
    { key: 'boxText', kind: 'textarea', label: 'Box under the numbers: text', max: 300, optional: true, placeholder: 'Like where to download a rate card (optional)', when: (v) => v.style === 'list' },
    { key: 'boxLink', kind: 'link', label: 'Box under the numbers: button', optional: true, hint: 'A link to a PDF downloads it.', when: (v) => v.style === 'list' }
  ]
})

const CIRCLES = [
  ['friends', 'Friends'],
  ['patrons', 'Patrons'],
  ['benefactors', 'Benefactors'],
  ['maestro', 'Maestro’s Circle']
] as const

const level = (name: string, amount: number, circle: string, impact: string, badge = '') => ({ name, amount: String(amount), circle, impact, badge })

export const giving = defineBlock({
  type: 'giving',
  name: 'Giving circles',
  badge: 'New',
  blurb: 'Monthly, quarterly or yearly giving levels in four circles, each with a plain Give button. Paid through Stripe.',
  variants: [{ key: 'start', label: 'Starts on', options: [['monthly', 'Monthly'], ['quarterly', 'Quarterly'], ['yearly', 'Yearly']] }],
  fields: [
    eyebrow,
    optionalHeading(),
    intro,
    {
      key: 'levels', kind: 'list', label: 'Giving levels', itemLabel: 'Level', min: 0, max: 16,
      note: 'Each level is a gift a month. Quarterly is three months’ worth, yearly twelve. They show in this order.',
      itemFields: [
        { key: 'name', kind: 'text', label: 'Name', max: 30, placeholder: 'First Chair' },
        { key: 'amount', kind: 'text', label: 'Dollars a month', max: 6, placeholder: '50' },
        { key: 'circle', kind: 'select', label: 'Circle', options: CIRCLES },
        { key: 'impact', kind: 'text', label: 'What the gift does', max: 120, optional: true, placeholder: 'Helps bring live music to our community' },
        { key: 'badge', kind: 'text', label: 'Highlight', max: 16, optional: true, placeholder: 'Most chosen' }
      ]
    },
    { key: 'perks', kind: 'lines', label: 'Short lines under the levels', max: 4, itemMax: 50, optional: true, placeholder: 'Change or stop anytime' },
    { key: 'thanks', kind: 'textarea', label: 'Thank-you message after giving', max: 400, optional: true, placeholder: 'Thank you! Your gift keeps the music playing. A receipt is on its way to your email.' }
  ],
  starter: {
    eyebrow: 'Recurring giving',
    heading: 'Join a Giving Circle',
    intro: 'Give a little every month, quarter or year and be part of the music all season long. For a one-time gift, use the giving options further down the page.',
    levels: [
      level('Music Lover', 10, 'friends', 'Helps keep the music playing all season'),
      level('Encore', 25, 'friends', 'Helps bring live music to our community'),
      level('First Chair', 50, 'patrons', 'Supports the musicians you hear on stage', 'Most chosen'),
      level('Concertmaster', 75, 'patrons', 'Helps young musicians learn and perform'),
      level('Soloist', 100, 'benefactors', 'Helps bring guest artists to our stage'),
      level('Standing Ovation', 150, 'benefactors', 'Helps the whole orchestra prepare each concert'),
      level('Grand Finale', 250, 'maestro', 'Helps make each season possible'),
      level('Maestro’s Circle', 500, 'maestro', 'Our most generous circle of monthly supporters')
    ],
    perks: ['Change or stop anytime', 'Secure payment by Stripe', 'Every gift supports the music']
  }
})
