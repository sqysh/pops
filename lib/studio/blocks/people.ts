import { defineBlock, isLive, isTyped, liveNote, sourceGroup } from '../define.ts'
import { eyebrow, intro, heading, optionalHeading } from './shared.ts'
import type { Variant } from '../fields.ts'

/* People and information: people, testimonials, quotes, FAQs, contact. */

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
    optionalHeading(50),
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

const notLine = (v: Variant) => v.layout !== 'line' && v.layout !== 'cards'
const isCards = (v: Variant) => v.layout === 'cards'

export const contact = defineBlock({
  type: 'contact',
  name: 'Contact',
  blurb: 'A closing line with phone, email and website. They become tap-to-call and email links.',
  variants: [
    { key: 'layout', label: 'Layout', options: [['strip', 'Closing line'], ['columns', 'Columns'], ['bar', 'Questions bar'], ['line', 'Footer line'], ['cards', 'Three cards']] }
  ],
  fields: [
    { key: 'closing', kind: 'text', label: 'Closing line', max: 80 },
    {
      key: 'body',
      kind: 'textarea',
      label: 'Text under it',
      max: 240,
      optional: true,
      placeholder: 'A sentence about who to call (optional)',
      when: (v) => v.layout === 'bar' || v.layout === 'columns' || v.layout === 'cards'
    },
    // the columns layout is a person to contact, as on the sponsorship page
    {
      key: 'label',
      kind: 'text',
      label: 'Small label above it',
      max: 30,
      optional: true,
      placeholder: 'Contact (optional)',
      when: (v) => v.layout === 'columns' || v.layout === 'cards'
    },
    // the three cards are the home page's "Have A Question?!": email, phone and address, each with a title and a line
    { key: 'emailTitle', kind: 'text', label: 'Email card: title', max: 30, placeholder: 'Email Us', when: isCards },
    { key: 'emailText', kind: 'text', label: 'Email card: line', max: 60, optional: true, placeholder: 'Get in touch via email', when: isCards },
    { key: 'phoneTitle', kind: 'text', label: 'Phone card: title', max: 30, placeholder: 'Call Us', when: isCards },
    { key: 'phoneText', kind: 'text', label: 'Phone card: line', max: 60, optional: true, placeholder: 'Mon–Fri 9AM–5PM EST', when: isCards },
    { key: 'addressTitle', kind: 'text', label: 'Address card: title', max: 30, placeholder: 'Visit Us', when: isCards },
    { key: 'addressText', kind: 'text', label: 'Address card: line', max: 60, optional: true, placeholder: 'Come see us in person', when: isCards },
    { key: 'image', kind: 'image', label: 'Background photo', when: isCards },
    { key: 'name', kind: 'text', label: 'Name', max: 60, optional: true, placeholder: 'Who to contact (optional)', when: (v) => v.layout === 'columns' },
    { key: 'role', kind: 'text', label: 'Their role', max: 80, optional: true, placeholder: 'Role (optional)', when: (v) => v.layout === 'columns' },
    { key: 'phone', kind: 'text', label: 'Phone', max: 30, optional: true, placeholder: 'Phone (optional)', hint: 'Becomes a tap-to-call link once it has 10 digits.' },
    { key: 'phone2', kind: 'text', label: 'Second phone', max: 30, optional: true, placeholder: 'Phone (optional)', when: (v) => v.layout === 'columns' },
    { key: 'email', kind: 'text', label: 'Email', max: 80, optional: true, placeholder: 'Email (optional)' },
    { key: 'website', kind: 'text', label: 'Website', max: 80, optional: true, placeholder: 'Website (optional)', when: notLine },
    { key: 'address', kind: 'text', label: 'Address', max: 120, optional: true, placeholder: 'Address (optional)', hint: 'Becomes a map link.', when: (v) => v.layout !== 'line' },
    { key: 'hours', kind: 'lines', label: 'Office hours', max: 6, itemMax: 60, optional: true, placeholder: 'Mon–Fri · 9 AM to 4 PM', when: notLine },
    {
      key: 'facebook',
      kind: 'url',
      label: 'Facebook page',
      optional: true,
      hint: 'Social links show as icons. Leave any of them blank to hide it.',
      when: notLine
    },
    { key: 'instagram', kind: 'url', label: 'Instagram', optional: true, when: notLine },
    { key: 'youtube', kind: 'url', label: 'YouTube channel', optional: true, when: notLine },
    // the footer line is a label and a few small links, as at the foot of the concerts page; its phone and email follow them
    {
      key: 'links',
      kind: 'list',
      label: 'Links',
      itemLabel: 'Link',
      min: 0,
      max: 4,
      optional: true,
      itemFields: [{ key: 'link', kind: 'link', label: 'Link' }],
      when: (v) => v.layout === 'line'
    },
    { key: 'button', kind: 'link', label: 'Button', optional: true, when: (v) => v.layout === 'columns' || v.layout === 'cards' }
  ]
})

export const form = defineBlock({
  type: 'form',
  name: 'Form',
  blurb: 'One of the site’s forms: the contact form, the newsletter sign-up or the camp application.',
  variants: [{ key: 'form', label: 'Which form', options: [['contact', 'Contact'], ['newsletter', 'Newsletter sign-up'], ['camp', 'Camp application']] }],
  fields: [
    {
      key: 'formNote',
      kind: 'note',
      label: '',
      text: 'The form’s labels and messages (and the contact form’s details beside it) are edited in Site text, beside Menus, under the form’s page. What it sends goes where it does now.'
    }
  ]
})
