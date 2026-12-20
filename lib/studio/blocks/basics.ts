import { defineBlock } from '../define.ts'
import { ORNAMENTS } from '../decor.ts'
import { eyebrow, ICONS, intro, heading, optionalHeading, panelWidth } from './shared.ts'

/* Page basics: headers, text, columns, small print. */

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
    { ...eyebrow, max: 60 },
    heading(70),
    { key: 'description', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'A sentence or two of intro (optional)' },
    { key: 'address', kind: 'text', label: 'Address after the intro', max: 120, optional: true, placeholder: 'Address (optional)', hint: 'Becomes a map link.' },
    { key: 'image', kind: 'image', label: 'Background photo', when: (v) => v.background === 'photo' }
  ]
})

export const hero = defineBlock({
  type: 'hero',
  name: 'Hero',
  blurb: 'A big opening statement with a photo and buttons.',
  variants: [{ key: 'layout', label: 'Layout', options: [['video', 'Video'], ['bleed', 'Full photo'], ['split', 'Split'], ['type', 'Text only']] }],
  fields: [
    // the video hero is the home page's: the orchestra on film, the logo, the heading and a red line under it
    { key: 'videoNote', kind: 'note', label: '', text: 'The film, the logo and the “Scroll” hint are the home page’s own.', when: (v) => v.layout === 'video' },
    { ...eyebrow, when: (v) => v.layout !== 'video' },
    heading(64),
    { key: 'subheading', kind: 'textarea', label: 'Intro', max: 200, optional: true, placeholder: 'A sentence or two of intro (optional)' },
    { key: 'primary', kind: 'link', label: 'Main button', optional: true },
    { key: 'secondary', kind: 'link', label: 'Second button', optional: true, when: (v) => v.layout !== 'video' },
    { key: 'image', kind: 'image', label: 'Photo', when: (v) => v.layout !== 'type' && v.layout !== 'video' }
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

export const story = defineBlock({
  type: 'story',
  name: 'Story with sidebar',
  blurb: 'A longer story beside a sidebar with a short note, a portrait and highlights, like About and Robyn Bell.',
  variants: [{ key: 'sidebar', label: 'Sidebar', options: [['right', 'On the right'], ['left', 'On the left']] }],
  fields: [
    eyebrow,
    optionalHeading(80),
    { key: 'image', kind: 'image', label: 'Wide photo above the story', optional: true },
    { key: 'body', kind: 'rich', label: 'Story', placeholder: 'Tell the story…', hint: 'The first paragraph is set off with a red line.' },
    { key: 'factsLabel', kind: 'text', label: 'Under the story: small label', max: 40, optional: true, placeholder: 'Credentials (optional)' },
    { key: 'facts', kind: 'lines', label: 'Under the story: highlights', max: 6, itemMax: 800, optional: true, placeholder: 'A degree, an award or a role' },
    { key: 'sideEyebrow', kind: 'text', label: 'Sidebar: small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
    { key: 'sideHeading', kind: 'text', label: 'Sidebar: heading', max: 80, optional: true, placeholder: 'Heading (optional)' },
    { key: 'sideText', kind: 'textarea', label: 'Sidebar: text', max: 600, optional: true, placeholder: 'A short note (optional)' },
    { key: 'sidePhoto', kind: 'image', label: 'Sidebar: portrait', optional: true },
    { key: 'sideList', kind: 'lines', label: 'Sidebar: highlights', max: 6, itemMax: 60, optional: true, placeholder: '50+ years of excellence' }
  ]
})

// named apart from its type so importing it never hides the browser's `document`
export const documentBlock = defineBlock({
  type: 'document',
  name: 'Document',
  blurb: 'A long page of text with section headings, like a privacy policy or an accessibility statement.',
  variants: [{ key: 'style', label: 'Style', options: [['framed', 'Framed title'], ['plain', 'Plain']] }],
  fields: [
    eyebrow,
    heading(70),
    { key: 'intro', kind: 'textarea', label: 'Intro', max: 400, optional: true, placeholder: 'What this page covers (optional)' },
    { key: 'body', kind: 'rich', label: 'Text', placeholder: 'Start writing…', hint: 'Use subheadings for each section.' },
    { key: 'updated', kind: 'text', label: 'Last updated', max: 60, optional: true, placeholder: 'Last updated: January 2027', hint: 'Shown at the foot of the page, or under the title in the plain style. Change it when the text changes.' }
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
    { key: 'trust', kind: 'lines', label: 'Reassurances above the button', max: 2, itemMax: 40, optional: true, placeholder: 'Tax deductible', hint: 'Up to two, shown with a shield and a lock, like “Tax deductible” and “Secure donation”.' },
    { key: 'link', kind: 'link', label: 'Button', optional: true },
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
    { key: 'columns', label: 'Columns', options: [['three', '3 across'], ['two', '2 across'], ['one', 'One column']] },
    panelWidth
  ],
  fields: [
    heading(),
    intro,
    {
      key: 'items', kind: 'list', label: 'Cards', itemLabel: 'Card', min: 2, max: 9,
      itemFields: [
        { key: 'icon', kind: 'select', label: 'Icon', options: ICONS, optional: true },
        { key: 'title', kind: 'text', label: 'Title', max: 50, placeholder: 'Title' },
        { key: 'text', kind: 'textarea', label: 'Text', max: 400, placeholder: 'A sentence or two' }
      ]
    },
    { key: 'note', kind: 'textarea', label: 'Note under the cards', max: 600, optional: true, placeholder: 'A closing note (optional)' }
  ]
})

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
