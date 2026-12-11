import { defineBlock, isLive, isTyped, liveNote, sourceGroup } from '../define.ts'
import { eyebrow, intro, heading, optionalHeading } from './shared.ts'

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
