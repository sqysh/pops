import { defineBlock, liveNote } from '../define.ts'
import { eyebrow, intro, heading, optionalHeading } from './shared.ts'
import type { Variant } from '../fields.ts'

/* Concerts and events: concert lists, packages, venues, and the event-page blocks. */

const isRows = (v: Variant) => v.layout === 'rows'
const OFFLINE = [
  { key: 'soonEyebrow', kind: 'text', label: 'Offline: small line above the heading', max: 60, optional: true, placeholder: 'The Pops Orchestra', when: isRows },
  { key: 'soonHeading', kind: 'text', label: 'Offline: heading', max: 60, optional: true, placeholder: 'Coming Soon', when: isRows },
  { key: 'soonMessage', kind: 'textarea', label: 'Offline: message', max: 300, optional: true, placeholder: 'Our concerts page is on its way. In the meantime, visit our homepage for the latest news and upcoming performances.', when: isRows },
  { key: 'soonButton', kind: 'text', label: 'Offline: button back home', max: 30, optional: true, placeholder: 'Back to Home', when: isRows }
] as const

export const concerts = defineBlock({
  type: 'concerts',
  name: 'Concerts',
  blurb: 'Your concerts, dates and ticket status, straight from CueBox.',
  live: 'CueBox',
  variants: [{ key: 'layout', label: 'Layout', options: [['cards', 'Cards'], ['rows', 'Rows with showtimes'], ['lineup', 'Season lineup']] }],
  fields: [
    { key: 'liveNote', kind: 'note', label: '', text: 'Concerts, showtimes and ticket status come from CueBox. Change them there and this block updates on its own.' },
    { key: 'source', kind: 'select', label: 'Which concerts', options: [['all', 'All concerts'], ['season', 'Main season'], ['sundays', 'Sundays@Neel']] },
    { key: 'limit', kind: 'select', label: 'How many', options: [['all', 'All upcoming'], ['3', 'Next 3'], ['6', 'Next 6']] },
    { ...eyebrow, when: (v) => v.layout === 'lineup' },
    { key: 'titleImage', kind: 'image', label: 'Season title artwork', optional: true, when: (v) => v.layout === 'lineup' },
    { key: 'taglines', kind: 'lines', label: 'Gold lines under the artwork', max: 4, itemMax: 60, optional: true, when: (v) => v.layout === 'lineup' },
    optionalHeading(),
    intro,
    {
      key: 'skip',
      kind: 'lines',
      label: 'Leave out',
      max: 6,
      itemMax: 60,
      optional: true,
      placeholder: 'Bubbles Bash',
      hint: 'Concerts whose name has any of these words stay off this list.'
    },
    { key: 'all', kind: 'link', label: 'Link to all concerts', optional: true, when: (v) => v.layout === 'lineup' },
    { key: 'cardLabel', kind: 'text', label: 'Small label on each concert', max: 40, placeholder: '2026–27 Season', when: (v) => v.layout === 'rows' },
    { key: 'buttonLabel', kind: 'text', label: 'Ticket button text', max: 20, placeholder: 'Tickets', when: (v) => v.layout !== 'lineup' },
    { key: 'empty', kind: 'textarea', label: 'When there are no concerts', max: 200, optional: true, placeholder: 'No concerts on sale right now. Check back soon.' },
    // what shows at /concerts while the page is taken offline; blank keeps the usual wording
    ...OFFLINE,
    { key: 'soonNote', kind: 'note', label: '', text: 'The four “Offline” lines show at /concerts while this page is taken offline, in place of the concerts.', when: isRows }
  ]
})

export const packages = defineBlock({
  type: 'packages',
  name: 'Ticket packages',
  blurb: 'Season and series packages with their prices and a buy button, typed in one package at a time.',
  variants: [{ key: 'layout', label: 'Layout', options: [['cards', 'Cards'], ['rows', 'Rows']] }],
  fields: [
    optionalHeading(),
    intro,
    {
      key: 'items',
      kind: 'list',
      label: 'Packages',
      itemLabel: 'Package',
      min: 0,
      max: 12,
      note: 'They show in this order. A package shows once it has a name and is on sale.',
      itemFields: [
        { key: 'name', kind: 'text', label: 'Name', max: 80, placeholder: 'Three Show Series Subscription' },
        { key: 'onSale', kind: 'select', label: 'On sale', options: [['yes', 'On sale: shown'], ['no', 'Not on sale: hidden']] },
        { key: 'tagline', kind: 'text', label: 'Short line under the name', max: 120, optional: true, placeholder: 'Get all three shows for $25 each' },
        { key: 'description', kind: 'textarea', label: 'What’s included', max: 800, optional: true, hint: 'Line breaks show as typed.' },
        { key: 'prices', kind: 'priceRows', label: 'Prices', max: 6, optional: true, hint: 'A row for each kind of seat, like General Seats, $130.' },
        { key: 'link', kind: 'url', label: 'Buy link (CueBox)', placeholder: 'https://thepopsorchestra.app.getcuebox.com/…' }
      ]
    },
    { key: 'buttonLabel', kind: 'text', label: 'Buy button text', max: 24, placeholder: 'Buy this package' },
    {
      key: 'help',
      kind: 'textarea',
      label: 'Help note under the packages',
      max: 240,
      optional: true,
      placeholder: 'How to get help (optional)',
      hint: 'Phone numbers and email addresses in it become links.'
    }
  ]
})

export const venues = defineBlock({
  type: 'venues',
  name: 'Venues',
  blurb: 'Your venues with photos, parking, access details and seat maps, typed in one venue at a time.',
  // the stored keys stay as they were, so pages saved before the tabs keep working
  variants: [{ key: 'layout', label: 'Layout', options: [['cards', 'Venue tabs'], ['rows', 'One after another']] }],
  fields: [
    optionalHeading(),
    intro,
    {
      key: 'items',
      kind: 'list',
      label: 'Venues',
      itemLabel: 'Venue',
      min: 0,
      max: 12,
      note: 'They show in this order. A venue shows once it has a name.',
      itemFields: [
        { key: 'name', kind: 'text', label: 'Name', max: 80, placeholder: 'Riverview Performing Arts Center' },
        {
          key: 'seatMap',
          kind: 'select',
          label: 'Seat map',
          options: [['none', 'No seat map'], ['riverview', 'Riverview'], ['scf-neel', 'Neel'], ['sarasota-opera-house', 'Sarasota Opera House'], ['parrish', 'Parrish']],
          hint: 'The seat maps match CueBox seat for seat. A new venue’s map has to be built before it can be chosen here.'
        },
        { key: 'capacity', kind: 'text', label: 'Seats', max: 10, optional: true, placeholder: '850', hint: 'Only needed without a seat map; with one, its seats are counted.' },
        { key: 'city', kind: 'text', label: 'City', max: 40, optional: true, placeholder: 'Sarasota' },
        { key: 'address', kind: 'text', label: 'Address', max: 120, optional: true, placeholder: '1 Ram Way, Sarasota, FL 34231', hint: 'Shown as written, under Address.' },
        { key: 'image', kind: 'image', label: 'Photo', optional: true },
        { key: 'accessibility', kind: 'textarea', label: 'Accessibility', max: 1000, optional: true },
        { key: 'setting', kind: 'textarea', label: 'Immersive environment', max: 1000, optional: true, hint: 'What it’s like to hear a concert there.' },
        { key: 'parking', kind: 'textarea', label: 'Parking', max: 600, optional: true }
      ]
    }
  ]
})

export const eventHero = defineBlock({
  type: 'eventHero',
  name: 'Event hero',
  blurb: 'Full-screen opener for an event, with a looping video or photo behind it.',
  variants: [
    { key: 'background', label: 'Background', options: [['video', 'Video'], ['photo', 'Photo'], ['glow', 'Color glow'], ['spotlights', 'Spotlights'], ['lights', 'Ceiling lights'], ['curtain', 'Stage curtain']] },
    { key: 'align', label: 'Text position', options: [['center', 'Centered'], ['left', 'Left']] }
  ],
  fields: [
    eyebrow,
    { key: 'title', kind: 'text', label: 'Event name', max: 40 },
    { key: 'date', kind: 'date', label: 'Date', optional: true },
    { key: 'subline', kind: 'text', label: 'Venue or time under the date', max: 60, optional: true, placeholder: 'Venue or time (optional)' },
    { key: 'primary', kind: 'link', label: 'Main button', optional: true },
    { key: 'secondary', kind: 'link', label: 'Second button', optional: true },
    { key: 'video', kind: 'video', label: 'Background video', when: (v) => v.background === 'video', hint: 'Plays silently on a loop. Visitors can pause it, and it stays still for anyone who has turned off motion on their device.' },
    { key: 'image', kind: 'image', label: 'Background photo', when: (v) => v.background === 'photo' }
  ]
})

export const eventDetails = defineBlock({
  type: 'eventDetails',
  name: 'Event details',
  blurb: 'Date, time and venue with a map link and add-to-calendar, made from what you type.',
  variants: [
    { key: 'layout', label: 'Layout', options: [['invitation', 'Invitation'], ['split', 'Text and card']] },
    { key: 'links', label: 'Calendar and directions links', options: [['show', 'Show'], ['hide', 'Hide']] }
  ],
  fields: [
    eyebrow,
    heading(70),
    { key: 'body', kind: 'rich', label: 'Description', placeholder: 'Describe the event…' },
    { key: 'date', kind: 'date', label: 'Date' },
    { key: 'start', kind: 'time', label: 'Starts' },
    { key: 'end', kind: 'time', label: 'Ends', optional: true, hint: 'Leave empty when there’s no set end time.' },
    { key: 'venue', kind: 'text', label: 'Venue', max: 60, placeholder: 'Venue name' },
    { key: 'address', kind: 'text', label: 'Address', max: 120, placeholder: 'Street address', hint: 'Becomes a map link and a “Get directions” button.' },
    { key: 'note', kind: 'text', label: 'Good to know', max: 60, optional: true, placeholder: 'Dress code or other note (optional)' }
  ]
})

export const schedule = defineBlock({
  type: 'schedule',
  name: 'Schedule',
  blurb: 'The run of the evening or the day, in time order.',
  variants: [{ key: 'layout', label: 'Layout', options: [['timeline', 'Timeline'], ['compact', 'Compact'], ['days', 'By day']] }],
  fields: [
    heading(),
    intro,
    {
      key: 'items', kind: 'list', label: 'Schedule', itemLabel: 'Item', min: 1, max: 30, sorted: true,
      note: 'Items are put in time order automatically.',
      itemFields: [
        { key: 'day', kind: 'text', label: 'Day', max: 30, placeholder: 'Monday', when: (v) => v.layout === 'days' },
        { key: 'time', kind: 'time', label: 'Time' },
        { key: 'title', kind: 'text', label: 'What happens', max: 60, placeholder: 'What happens' },
        { key: 'description', kind: 'text', label: 'Details', max: 120, optional: true, placeholder: 'Details (optional)' }
      ]
    }
  ]
})

export const tickets = defineBlock({
  type: 'tickets',
  name: 'Ticket prices',
  blurb: 'Ticket types and prices, with sold-out labels and a buy button.',
  variants: [{ key: 'layout', label: 'Layout', options: [['cards', 'Cards'], ['list', 'Price list']] }],
  fields: [
    heading(50),
    intro,
    {
      key: 'tiers', kind: 'list', label: 'Ticket types', itemLabel: 'Ticket type', min: 1, max: 6,
      itemFields: [
        { key: 'name', kind: 'text', label: 'Name', max: 40, placeholder: 'Ticket name' },
        { key: 'price', kind: 'text', label: 'Price', max: 16, placeholder: '$0' },
        { key: 'note', kind: 'text', label: 'Note', max: 120, optional: true, placeholder: 'Note (optional)' },
        { key: 'status', kind: 'select', label: 'Status', options: [['available', 'On sale'], ['few', 'Few left'], ['soldout', 'Sold out']] }
      ]
    },
    { key: 'button', kind: 'link', label: 'Buy button', optional: true },
    { key: 'fine', kind: 'text', label: 'Small print', max: 120, optional: true, placeholder: 'Parking, deadlines and so on (optional)' }
  ]
})
