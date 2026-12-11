import { defineBlock, isLive, isTyped, liveNote, sourceGroup } from './define.ts'
import { ORNAMENTS } from './decor.ts'
import { LIMITS } from './sponsors.ts'

/*
 * Every block a client can add. A block is its layout choices (`variants`) and
 * its fields; how it looks lives in the renderer and the theme, never here.
 */

const eyebrow = { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' } as const
const intro = { key: 'intro', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'Short intro (optional)' } as const
const heading = (max = 60) => ({ key: 'heading', kind: 'text', label: 'Heading', max }) as const
const optionalHeading = (max = 60) => ({ key: 'heading', kind: 'text', label: 'Heading', max, optional: true, placeholder: 'Heading (optional)' }) as const

/* ── Page basics ─────────────────────────────────────── */

export const pageHeader = defineBlock({
  type: 'pageHeader',
  name: 'Page header',
  blurb: 'The banner at the top of an inner page, with breadcrumb, heading and intro.',
  variants: [
    { key: 'background', label: 'Background', options: [['photo', 'Photo'], ['plain', 'Plain']] },
    { key: 'align', label: 'Text position', options: [['left', 'Left'], ['center', 'Centered']] }
  ],
  fields: [
    { key: 'crumb', kind: 'text', label: 'Breadcrumb name for this page', max: 30, placeholder: 'This page' },
    { key: 'parent', kind: 'link', label: 'Parent page in the breadcrumb', optional: true },
    eyebrow,
    heading(70),
    { key: 'description', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'A sentence or two of intro (optional)' },
    { key: 'image', kind: 'image', label: 'Background photo', when: (v) => v.background === 'photo' }
  ]
})

export const hero = defineBlock({
  type: 'hero',
  name: 'Hero',
  blurb: 'A big opening statement with a photo and buttons.',
  variants: [{ key: 'layout', label: 'Layout', options: [['bleed', 'Full photo'], ['split', 'Split'], ['type', 'Text only']] }],
  fields: [
    eyebrow,
    heading(64),
    { key: 'subheading', kind: 'textarea', label: 'Intro', max: 200, optional: true, placeholder: 'A sentence or two of intro (optional)' },
    { key: 'primary', kind: 'link', label: 'Main button', optional: true },
    { key: 'secondary', kind: 'link', label: 'Second button', optional: true },
    { key: 'image', kind: 'image', label: 'Photo', when: (v) => v.layout !== 'type' }
  ]
})

export const richText = defineBlock({
  type: 'richText',
  name: 'Text',
  blurb: 'Paragraphs with subheadings, lists and links.',
  variants: [
    { key: 'columns', label: 'Columns', options: [['one', 'One column'], ['two', 'Two columns']] },
    { key: 'style', label: 'First paragraph', options: [['standard', 'Standard'], ['lead', 'Larger']] },
    { key: 'align', label: 'Alignment', options: [['left', 'Left'], ['center', 'Centered']] }
  ],
  fields: [
    optionalHeading(),
    { key: 'subheading', kind: 'text', label: 'Subheading', max: 120, optional: true, placeholder: 'A sentence under the heading (optional)', hint: 'Shown in larger text between the heading and the paragraphs.' },
    { key: 'body', kind: 'rich', label: 'Text', placeholder: 'Start writing…' }
  ]
})

export const twoColumns = defineBlock({
  type: 'twoColumns',
  name: 'Two columns',
  blurb: 'Two short texts side by side, like a main message and a contact for questions.',
  variants: [{ key: 'divider', label: 'Line between them', options: [['show', 'Show'], ['hide', 'Hide']] }],
  fields: [
    { key: 'leftEyebrow', kind: 'text', label: 'Left: small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
    { key: 'leftBody', kind: 'rich', label: 'Left: text', placeholder: 'Main message…' },
    { key: 'rightEyebrow', kind: 'text', label: 'Right: small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
    { key: 'rightBody', kind: 'rich', label: 'Right: text', placeholder: 'Second message…' },
    {
      key: 'rightLinks', kind: 'list', label: 'Right: links', itemLabel: 'Link', min: 0, max: 4, optional: true,
      note: 'Shown under the right-hand text, like an email address and a phone number.',
      itemFields: [{ key: 'link', kind: 'link', label: 'Link' }]
    },
    { key: 'rightSignature', kind: 'text', label: 'Right: name under the links', max: 60, optional: true, placeholder: 'Contact name (optional)' }
  ]
})

export const smallPrint = defineBlock({
  type: 'smallPrint',
  name: 'Small print',
  blurb: 'Legal notices and registration statements, set small at the foot of a page.',
  variants: [],
  fields: [{ key: 'text', kind: 'textarea', label: 'Text', max: 1200, placeholder: 'Legal notice' }]
})

export const textImage = defineBlock({
  type: 'textImage',
  name: 'Text and photo',
  blurb: 'A short story beside a photo. Put the photo on either side.',
  variants: [
    { key: 'side', label: 'Photo position', options: [['left', 'Photo left'], ['right', 'Photo right']] },
    { key: 'frame', label: 'Photo style', options: [['framed', 'Framed'], ['bleed', 'Edge to edge']] }
  ],
  fields: [
    eyebrow,
    heading(70),
    { key: 'body', kind: 'rich', label: 'Text', placeholder: 'Tell the story…' },
    { key: 'link', kind: 'link', label: 'Text link', optional: true },
    { key: 'image', kind: 'image', label: 'Photo' },
    {
      key: 'facts', kind: 'list', label: 'Key facts', itemLabel: 'Fact', min: 0, max: 6, optional: true,
      note: 'Short label and value rows, like “Ages · 14 to 18”.',
      itemFields: [
        { key: 'label', kind: 'text', label: 'Label', max: 20, placeholder: 'Label' },
        { key: 'value', kind: 'text', label: 'Value', max: 120, placeholder: 'Value' }
      ]
    },
    {
      key: 'badges', kind: 'list', label: 'Badges on the photo', itemLabel: 'Badge', min: 0, max: 2, optional: true,
      itemFields: [
        { key: 'value', kind: 'text', label: 'Number', max: 8, placeholder: '40' },
        { key: 'label', kind: 'text', label: 'Label', max: 30, placeholder: 'Students' }
      ]
    }
  ]
})

export const features = defineBlock({
  type: 'features',
  name: 'Feature cards',
  blurb: 'Short reasons or benefits, each with an icon, title and a line of text.',
  variants: [
    { key: 'layout', label: 'Style', options: [['cards', 'Cards'], ['simple', 'Simple']] },
    { key: 'columns', label: 'Columns', options: [['three', '3 across'], ['two', '2 across']] }
  ],
  fields: [
    eyebrow,
    heading(),
    intro,
    {
      key: 'items', kind: 'list', label: 'Cards', itemLabel: 'Card', min: 2, max: 9,
      itemFields: [
        { key: 'icon', kind: 'select', label: 'Icon', options: [['', 'No icon'], ['music', 'Music'], ['ticket', 'Ticket'], ['heart', 'Heart'], ['users', 'People'], ['megaphone', 'Megaphone'], ['award', 'Award'], ['gift', 'Gift'], ['star', 'Star'], ['mic', 'Microphone'], ['graduation', 'Graduation'], ['calendar', 'Calendar'], ['pin', 'Map pin'], ['eye', 'Eye'], ['book', 'Book'], ['globe', 'Globe']] },
        { key: 'title', kind: 'text', label: 'Title', max: 50, placeholder: 'Title' },
        { key: 'text', kind: 'textarea', label: 'Text', max: 240, placeholder: 'A sentence or two' }
      ]
    }
  ]
})

/* ── Concerts and events ─────────────────────────────── */

export const concerts = defineBlock({
  type: 'concerts',
  name: 'Concerts',
  blurb: 'Your concerts, dates and ticket status, straight from CueBox.',
  live: 'CueBox',
  variants: [{ key: 'layout', label: 'Layout', options: [['cards', 'Cards'], ['lineup', 'Season lineup']] }],
  fields: [
    { key: 'liveNote', kind: 'note', label: '', text: 'Concerts, showtimes and ticket status come from CueBox. Change them there and this block updates on its own.' },
    { key: 'source', kind: 'select', label: 'Which concerts', options: [['all', 'All concerts'], ['season', 'Main season'], ['sundays', 'Sundays@Neel']] },
    { key: 'limit', kind: 'select', label: 'How many', options: [['all', 'All upcoming'], ['3', 'Next 3'], ['6', 'Next 6']] },
    eyebrow,
    heading(),
    intro,
    { key: 'all', kind: 'link', label: 'Link to all concerts', optional: true },
    { key: 'buttonLabel', kind: 'text', label: 'Ticket button text', max: 20, placeholder: 'Tickets' }
  ]
})

export const packages = defineBlock({
  type: 'packages',
  name: 'Ticket packages',
  blurb: 'Season and series packages from Subscriptions, with prices and a buy button.',
  live: 'Subscriptions',
  variants: [{ key: 'layout', label: 'Layout', options: [['cards', 'Cards'], ['rows', 'Rows']] }],
  fields: [
    liveNote('Subscriptions'),
    eyebrow,
    heading(),
    intro,
    { key: 'buttonLabel', kind: 'text', label: 'Buy button text', max: 24, placeholder: 'Buy this package' },
    { key: 'help', kind: 'textarea', label: 'Help note under the packages', max: 240, optional: true, placeholder: 'How to get help (optional)' }
  ]
})

export const venues = defineBlock({
  type: 'venues',
  name: 'Venues',
  blurb: 'Your venues with photos, parking and access details.',
  live: 'Venues',
  variants: [{ key: 'layout', label: 'Layout', options: [['cards', 'Cards'], ['rows', 'Rows']] }],
  fields: [liveNote('Venues'), eyebrow, heading(), intro]
})

export const eventHero = defineBlock({
  type: 'eventHero',
  name: 'Event hero',
  blurb: 'Full-screen opener for an event, with a looping video or photo behind it.',
  variants: [
    { key: 'background', label: 'Background', options: [['video', 'Video'], ['photo', 'Photo']] },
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
    { key: 'end', kind: 'time', label: 'Ends', optional: true },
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

/* ── Fundraising ─────────────────────────────────────── */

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
  variants: [{ key: 'style', label: 'Style', options: [['detailed', 'With benefits'], ['compact', 'Compact']] }],
  fields: [
    eyebrow,
    heading(),
    { key: 'intro', kind: 'rich', label: 'Intro', optional: true, placeholder: 'Why sponsor? (optional)' },
    { key: 'href', kind: 'url', label: 'Where the boxes link to', optional: true, hint: 'Every box with spots left links here.' },
    { key: 'cardButton', kind: 'text', label: 'Text at the bottom of open boxes', max: 30, optional: true, placeholder: 'Become a sponsor' },
    { key: 'creditPrefix', kind: 'text', label: 'Credit wording', max: 30, placeholder: 'Generously sponsored by' },
    {
      key: 'levels', kind: 'list', label: 'Levels', itemLabel: 'Level', min: 1, max: 8,
      itemFields: [
        { key: 'name', kind: 'text', label: 'Name', max: 40, placeholder: 'Level name' },
        { key: 'price', kind: 'text', label: 'Price', max: 16, placeholder: '$0' },
        { key: 'limit', kind: 'select', label: 'How many can sponsor this level', options: LIMITS, hint: 'With a limit, the box stops taking sponsors once that many names are listed below.' },
        { key: 'availability', kind: 'text', label: 'Wording about spots', max: 60, optional: true, placeholder: 'Like “Two sponsorship opportunities” (optional)' },
        { key: 'sponsors', kind: 'lines', label: 'Sponsored by', max: 10, itemMax: 80, optional: true, placeholder: 'A sponsor’s name', hint: 'One name per line. Shows “Generously sponsored by …” on the box.' },
        { key: 'description', kind: 'textarea', label: 'Description', max: 300, optional: true, placeholder: 'Description (optional)' },
        { key: 'benefits', kind: 'lines', label: 'Benefits', max: 12, itemMax: 120, optional: true, placeholder: 'Add a benefit', hint: 'End a line with a colon to make it a small heading, like “Print:”.', when: (v) => v.style === 'detailed' }
      ]
    }
  ]
})

export const stats = defineBlock({
  type: 'stats',
  name: 'By the numbers',
  blurb: 'Big figures that show impact, like musicians, audiences or scholarships.',
  variants: [{ key: 'style', label: 'Style', options: [['row', 'Plain'], ['photo', 'Over a photo']] }],
  fields: [
    eyebrow,
    optionalHeading(),
    {
      key: 'items', kind: 'list', label: 'Numbers', itemLabel: 'Number', min: 2, max: 6,
      itemFields: [
        { key: 'value', kind: 'text', label: 'Number', max: 10, placeholder: '100' },
        { key: 'label', kind: 'text', label: 'What it counts', max: 40, placeholder: 'What it counts' },
        { key: 'note', kind: 'text', label: 'Note', max: 60, optional: true, placeholder: 'Note (optional)' }
      ]
    },
    { key: 'image', kind: 'image', label: 'Background photo', when: (v) => v.style === 'photo' }
  ]
})

/* ── Photos and video ────────────────────────────────── */

export const video = defineBlock({
  type: 'video',
  name: 'Video',
  blurb: 'YouTube videos as one player, a player with a list, or a grid.',
  variants: [{ key: 'layout', label: 'Layout', options: [['gallery', 'Player and list'], ['single', 'One video'], ['grid', 'Grid']] }],
  fields: [
    eyebrow,
    optionalHeading(),
    intro,
    {
      key: 'videos', kind: 'list', label: 'Videos', itemLabel: 'Video', min: 1, max: 16,
      itemFields: [
        { key: 'url', kind: 'youtube', label: 'YouTube link' },
        { key: 'title', kind: 'text', label: 'Title', max: 80, placeholder: 'Video title' }
      ]
    }
  ]
})

export const photoGrid = defineBlock({
  type: 'photoGrid',
  name: 'Photo grid',
  blurb: 'A gallery of photos with optional captions. Visitors can click to enlarge.',
  live: 'Media gallery',
  variants: [
    { key: 'layout', label: 'Layout', options: [['mosaic', 'Mosaic'], ['three', '3 across'], ['two', '2 across']] },
    sourceGroup('Media gallery')
  ],
  fields: [
    liveNote('Media gallery', isLive),
    optionalHeading(),
    intro,
    {
      key: 'photos', kind: 'list', label: 'Photos', itemLabel: 'Photo', min: 2, max: 24, library: 'photos', when: isTyped,
      itemFields: [
        { key: 'image', kind: 'image', label: 'Photo' },
        { key: 'caption', kind: 'text', label: 'Caption', max: 90, optional: true, placeholder: 'Caption (optional)' }
      ]
    }
  ]
})

/* ── People and information ──────────────────────────── */

export const people = defineBlock({
  type: 'people',
  name: 'People',
  blurb: 'Staff, board members or musicians with photos and roles.',
  live: 'Team members',
  variants: [
    { key: 'layout', label: 'Layout', options: [['grid', 'Grid'], ['list', 'With bios']] },
    sourceGroup('Team members')
  ],
  fields: [
    liveNote('Team members', isLive),
    { key: 'group', kind: 'select', label: 'Which team', options: [['STAFF', 'Staff'], ['BOARD_MEMBER', 'Board members'], ['MUSICIAN', 'Musicians']], when: isLive },
    heading(50),
    intro,
    {
      key: 'people', kind: 'list', label: 'People', itemLabel: 'Person', min: 1, max: 60, library: 'photos', when: isTyped,
      itemFields: [
        { key: 'image', kind: 'image', label: 'Photo' },
        { key: 'name', kind: 'text', label: 'Name', max: 60, placeholder: 'Name' },
        { key: 'role', kind: 'text', label: 'Role', max: 80, placeholder: 'Role' },
        { key: 'bio', kind: 'textarea', label: 'Short bio', max: 400, optional: true, placeholder: 'Short bio (optional)', when: (v) => v.layout === 'list' }
      ]
    }
  ]
})

export const testimonials = defineBlock({
  type: 'testimonials',
  name: 'Testimonials',
  blurb: 'Published testimonials, one at a time or all together.',
  live: 'Testimonials',
  variants: [{ key: 'layout', label: 'Layout', options: [['carousel', 'One at a time'], ['wall', 'All together']] }],
  fields: [
    liveNote('Testimonials'),
    { key: 'count', kind: 'select', label: 'How many', options: [['all', 'All published'], ['3', '3'], ['6', '6']] },
    eyebrow,
    optionalHeading()
  ]
})

export const quote = defineBlock({
  type: 'quote',
  name: 'Quote',
  blurb: 'A single testimonial from an audience member, musician or partner.',
  variants: [{ key: 'layout', label: 'Layout', options: [['statement', 'Statement'], ['portrait', 'With portrait']] }],
  fields: [
    { key: 'quote', kind: 'textarea', label: 'Quote', max: 400 },
    { key: 'name', kind: 'text', label: 'Name', max: 60 },
    { key: 'role', kind: 'text', label: 'Who they are', max: 80, optional: true, placeholder: 'Who they are (optional)' },
    { key: 'photo', kind: 'image', label: 'Portrait', when: (v) => v.layout === 'portrait' }
  ]
})

export const faq = defineBlock({
  type: 'faq',
  name: 'Questions',
  blurb: 'Common questions and answers, like parking, access and what to wear.',
  variants: [{ key: 'layout', label: 'Layout', options: [['accordion', 'Fold-out'], ['columns', 'All open']] }],
  fields: [
    heading(50),
    intro,
    {
      key: 'items', kind: 'list', label: 'Questions', itemLabel: 'Question', min: 1, max: 30,
      itemFields: [
        { key: 'question', kind: 'text', label: 'Question', max: 120, placeholder: 'Question' },
        { key: 'answer', kind: 'textarea', label: 'Answer', max: 800, placeholder: 'Answer' }
      ]
    }
  ]
})

export const contact = defineBlock({
  type: 'contact',
  name: 'Contact',
  blurb: 'A closing line with phone, email and website. They become tap-to-call and email links.',
  variants: [{ key: 'layout', label: 'Layout', options: [['strip', 'Closing line'], ['columns', 'Columns'], ['bar', 'Questions bar']] }],
  fields: [
    { key: 'closing', kind: 'text', label: 'Closing line', max: 80 },
    { key: 'body', kind: 'textarea', label: 'Text under it', max: 240, optional: true, placeholder: 'A sentence about who to call (optional)', when: (v) => v.layout === 'bar' },
    { key: 'phone', kind: 'text', label: 'Phone', max: 30, optional: true, placeholder: 'Phone (optional)', hint: 'Becomes a tap-to-call link once it has 10 digits.' },
    { key: 'email', kind: 'text', label: 'Email', max: 80, optional: true, placeholder: 'Email (optional)' },
    { key: 'website', kind: 'text', label: 'Website', max: 80, optional: true, placeholder: 'Website (optional)' },
    { key: 'address', kind: 'text', label: 'Address', max: 120, optional: true, placeholder: 'Address (optional)', hint: 'Becomes a map link.' },
    { key: 'hours', kind: 'lines', label: 'Office hours', max: 6, itemMax: 60, optional: true, placeholder: 'Mon–Fri · 9 AM to 4 PM' },
    { key: 'facebook', kind: 'url', label: 'Facebook page', optional: true, hint: 'Social links show as icons. Leave any of them blank to hide it.' },
    { key: 'instagram', kind: 'url', label: 'Instagram', optional: true },
    { key: 'youtube', kind: 'url', label: 'YouTube channel', optional: true }
  ]
})

/* ── News and promotion ──────────────────────────────── */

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

/* ── Decoration ──────────────────────────────────────── */

export const divider = defineBlock({
  type: 'divider',
  name: 'Divider',
  blurb: 'A small ornament between two sections.',
  variants: [
    { key: 'style', label: 'Ornament', options: ORNAMENTS, show: 'ornament' },
    { key: 'space', label: 'Space around it', options: [['small', 'Tight'], ['large', 'Roomy']] }
  ],
  fields: []
})
