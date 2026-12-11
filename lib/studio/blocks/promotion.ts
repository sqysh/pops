import { defineBlock, isLive, isTyped, liveNote, sourceGroup } from '../define.ts'
import { eyebrow, intro, heading, optionalHeading } from './shared.ts'

/* News and promotion: news, events, calls to action, logos. */

export const news = defineBlock({
  type: 'news',
  name: 'Latest news',
  blurb: 'Your newest articles from News, laid out for you.',
  live: 'News',
  variants: [{ key: 'layout', label: 'Layout', options: [['featured', 'Featured'], ['grid', 'Grid'], ['list', 'List']] }],
  fields: [
    liveNote('News'),
    { key: 'count', kind: 'select', label: 'How many articles', options: [['3', '3'], ['4', '4'], ['6', '6']] },
    eyebrow,
    heading(),
    { key: 'all', kind: 'link', label: 'Link to all news', optional: true }
  ]
})

export const events = defineBlock({
  type: 'events',
  name: 'Events',
  blurb: 'Upcoming events with dates, venues and links, typed in or from Events.',
  live: 'Events',
  variants: [
    { key: 'layout', label: 'Layout', options: [['list', 'List'], ['cards', 'Cards']] },
    sourceGroup('Events in admin')
  ],
  fields: [
    liveNote('Events', isLive),
    heading(),
    intro,
    { key: 'all', kind: 'link', label: 'Link to all events', optional: true },
    {
      key: 'items', kind: 'list', label: 'Events', itemLabel: 'Event', min: 1, max: 12, sorted: true, when: isTyped,
      note: 'Events are listed by date automatically.',
      itemFields: [
        { key: 'title', kind: 'text', label: 'Name', max: 80, placeholder: 'Event name' },
        { key: 'date', kind: 'date', label: 'Date' },
        { key: 'time', kind: 'time', label: 'Start time', optional: true },
        { key: 'venue', kind: 'text', label: 'Venue', max: 80, optional: true, placeholder: 'Venue' },
        { key: 'ticket', kind: 'link', label: 'Button', optional: true }
      ]
    }
  ]
})

export const cta = defineBlock({
  type: 'cta',
  name: 'Call to action',
  blurb: 'One clear ask, like donating or buying tickets.',
  variants: [{ key: 'style', label: 'Style', options: [['band', 'Color band'], ['card', 'Card'], ['photo', 'With photo']] }],
  fields: [
    eyebrow,
    heading(),
    { key: 'body', kind: 'textarea', label: 'Text', max: 260, optional: true, placeholder: 'A sentence about why it matters (optional)' },
    { key: 'primary', kind: 'link', label: 'Main button' },
    { key: 'secondary', kind: 'link', label: 'Second button', optional: true },
    { key: 'image', kind: 'image', label: 'Photo', when: (v) => v.style === 'photo' }
  ]
})

export const logos = defineBlock({
  type: 'logos',
  name: 'Sponsor logos',
  blurb: 'Sponsor or partner logos, shown in one color. Typed in or from Sponsors.',
  live: 'Sponsors',
  variants: [
    { key: 'layout', label: 'Layout', options: [['strip', 'Row'], ['grid', 'Grid'], ['scroll', 'Scrolling']] },
    sourceGroup('Sponsors in admin')
  ],
  fields: [
    liveNote('Sponsors', isLive),
    optionalHeading(),
    {
      key: 'logos', kind: 'list', label: 'Logos', itemLabel: 'Logo', min: 1, max: 40, library: 'logos', when: isTyped,
      note: 'Logos are shown in one color to match the site. Transparent PNG or SVG files look best.',
      itemFields: [
        { key: 'image', kind: 'image', label: 'Logo', library: 'logos', altLabel: 'Sponsor name' },
        { key: 'href', kind: 'url', label: 'Sponsor’s website', optional: true }
      ]
    }
  ]
})
