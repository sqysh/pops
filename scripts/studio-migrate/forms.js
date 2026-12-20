import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block } from './helpers.js'

/* ── Contact, Subscribe and Camp Application: a page header, then the page's form ── */

const formPage = async ({ content, slug, title, description, form, prefix, headingKey, descriptionKey }) => {
  const { pageContent } = await import(`../../lib/constants/page-content/${slug}.ts`)
  const { t } = pageCopy(content, pageContent)
  return {
    title,
    path: `/${slug}`,
    doc: {
      ...emptyDocument('pops'),
      seo: { title, description, image: null },
      blocks: [
        block('pageHeader', { background: 'plain' }, {
          crumb: t(`${prefix}_hero_breadcrumb`),
          eyebrow: t(`${prefix}_hero_overline`),
          heading: t(headingKey),
          description: t(descriptionKey)
        }),
        // the form, its labels and messages stay as they are, in Page Content
        block('form', { form }, {})
      ]
    }
  }
}

export const contact = (content) =>
  formPage({
    content,
    slug: 'contact',
    title: 'Contact Us',
    description: 'Contact The Pops Orchestra: call the box office at 941-926-7677, email info@thepopsorchestra.org or send us a message.',
    form: 'contact',
    prefix: 'contact',
    headingKey: 'contact_form_heading',
    descriptionKey: 'contact_hero_description'
  })

export const subscribe = (content) =>
  formPage({
    content,
    slug: 'subscribe',
    title: 'Subscribe to Our Newsletter',
    description: 'Sign up for Pops Orchestra concert news, announcements and special offers.',
    form: 'newsletter',
    prefix: 'newsletter',
    headingKey: 'connect_with_us_heading',
    descriptionKey: 'connect_with_us_subheading'
  })

export const campApplication = (content) =>
  formPage({
    content,
    slug: 'camp-application',
    title: 'Camping With The Pops Application',
    description: 'Apply for Camping With The Pops, a music camp for students from The Pops Orchestra of Bradenton and Sarasota.',
    form: 'camp',
    prefix: 'camp',
    headingKey: 'camp_hero_heading',
    descriptionKey: 'camp_hero_description'
  })
