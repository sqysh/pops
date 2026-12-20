import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block, h3, p, runsWith, ul } from './helpers.js'

/* ── Accessibility ────────────────────────────────────── */
export async function accessibility(content) {
  const { pageContent } = await import('../../lib/constants/page-content/accessibility.ts')
  const { t, list } = pageCopy(content, pageContent)

  return {
    title: 'Accessibility',
    path: '/accessibility',
    doc: {
      ...emptyDocument('pops'),
      seo: { title: 'Accessibility', description: 'Our commitment to making our website and our concerts accessible to everyone.', image: null },
      blocks: [
        // the plain style is this page's own look
        block('document', { style: 'plain' }, {
          heading: t('accessibility_heading'),
          body: [
            p(t('accessibility_intro')),
            h3(t('accessibility_site_heading')),
            p(t('accessibility_site_body')),
            h3(t('accessibility_menu_heading')),
            // the key was drawn as a keyboard key; rich text shows it in bold
            p(runsWith(t('accessibility_menu_body'), { key: { text: t('accessibility_menu_key'), bold: true } })),
            h3(t('accessibility_disclaimer_heading')),
            p(t('accessibility_disclaimer_body')),
            ul(list('accessibility_disclaimer_items')),
            h3(t('accessibility_help_heading')),
            p(t('accessibility_help_body')),
            h3(t('accessibility_contact_heading')),
            // the email address and phone number were linked in the page's code; Studio makes the links editable
            p([{ text: t('accessibility_contact_email_label'), bold: true }, { text: ' ' }, { text: t('accessibility_contact_email'), href: 'mailto:info@thepopsorchestra.org' }]),
            p([{ text: t('accessibility_contact_phone_label'), bold: true }, { text: ' ' }, { text: t('accessibility_contact_phone'), href: 'tel:+19419267677' }])
          ],
          updated: t('accessibility_updated')
        })
      ]
    }
  }
}
