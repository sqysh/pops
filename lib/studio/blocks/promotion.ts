import { defineBlock, liveNote } from '../define.ts'
import { eyebrow, intro, heading, optionalHeading } from './shared.ts'

/* News and promotion: news, calls to action, logos. */

export const news = defineBlock({
  type: 'news',
  name: 'Latest news',
  blurb: 'Your newest posts, as cards, a list or a magazine page.',
  live: 'News',
  variants: [{ key: 'layout', label: 'Layout', options: [['featured', 'Featured'], ['grid', 'Grid'], ['list', 'List'], ['magazine', 'Magazine']] }],
  fields: [
    liveNote('News'),
    { key: 'count', kind: 'select', label: 'How many articles', options: [['3', '3'], ['4', '4'], ['6', '6'], ['all', 'All of them']] },
    eyebrow,
    optionalHeading(),
    { key: 'all', kind: 'link', label: 'Link to all news', optional: true, when: (v) => v.layout === 'featured' },
    // the grid, list and magazine are a whole news page, as /news is
    { key: 'back', kind: 'link', label: 'Back link above the heading', optional: true, when: (v) => v.layout !== 'featured' },
    { key: 'readMore', kind: 'text', label: 'Words on each card', max: 24, optional: true, placeholder: 'Read more' },
    { key: 'empty', kind: 'text', label: 'When there’s no news', max: 80, optional: true, placeholder: 'No news yet. Check back soon.' }
  ]
})

export const cta = defineBlock({
  type: 'cta',
  name: 'Call to action',
  blurb: 'One clear ask, like donating or buying tickets.',
  variants: [{ key: 'style', label: 'Style', options: [['card', 'Card'], ['box', 'Outlined box'], ['band', 'Color band'], ['photo', 'With photo']] }],
  fields: [
    { ...eyebrow, when: (v) => v.style === 'band' || v.style === 'photo' },
    heading(),
    {
      key: 'body',
      kind: 'textarea',
      label: 'Text',
      max: 500,
      optional: true,
      placeholder: 'A sentence about why it matters (optional)',
      hint: 'Each new line starts a new paragraph.'
    },
    { key: 'primary', kind: 'link', label: 'Main button' },
    { key: 'secondary', kind: 'link', label: 'Second button', optional: true },
    {
      key: 'note',
      kind: 'text',
      label: 'Small line',
      max: 80,
      optional: true,
      placeholder: 'A date, or a word under the button (optional)',
      hint: 'In the color band it sits under the heading; with a photo, under the button.',
      when: (v) => v.style === 'band' || v.style === 'photo'
    },
    { key: 'image', kind: 'image', label: 'Photo', when: (v) => v.style === 'photo' },
    { key: 'hideNote', kind: 'note', label: '', text: 'While the main button’s page isn’t live (Bubbles Bash between seasons, say), the band hides itself.', when: (v) => v.style === 'band' }
  ]
})

export const logos = defineBlock({
  type: 'logos',
  name: 'Sponsor logos',
  blurb: 'Your sponsors’ logos, each linking to their website, typed in one sponsor at a time.',
  variants: [{ key: 'layout', label: 'Layout', options: [['strip', 'Row'], ['grid', 'Grid'], ['scroll', 'Scrolling']] }],
  fields: [
    eyebrow,
    optionalHeading(),
    intro,
    {
      key: 'logos', kind: 'list', label: 'Sponsors', itemLabel: 'Sponsor', min: 0, max: 40, library: 'logos',
      note: 'They show in this order, Media sponsors in their own smaller row. Transparent PNG or SVG logos look best.',
      itemFields: [
        { key: 'image', kind: 'image', label: 'Logo', library: 'logos', altLabel: 'Sponsor name' },
        { key: 'href', kind: 'url', label: 'Sponsor’s website', optional: true },
        { key: 'level', kind: 'select', label: 'Level', options: [['season', 'Season Sponsor'], ['concert', 'Concert Sponsor'], ['guest', 'Guest Artist Sponsor'], ['principal', 'Principal Sponsor'], ['media', 'Media Sponsor']] },
        { key: 'amount', kind: 'text', label: 'Gift', max: 20, optional: true, private: true, placeholder: '$10,000', hint: 'For your records. Never shown on the website.' }
      ]
    }
  ]
})
