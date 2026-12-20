import { pageCopy } from '../../lib/page-content/copy.ts'
import { longDate } from '../../lib/studio/format.ts'
import { emptyDocument, newBlock } from '../../lib/studio/document.ts'
import { block, h3, p, runsWith, ul } from './helpers.js'

/* ── Privacy policy ───────────────────────────────────── */
export async function privacyPolicy(content, row) {
  const { pageContent } = await import('../../lib/constants/page-content/privacy-policy.ts')
  const { t, list } = pageCopy(content, pageContent)
  // the links were written into the page's code; Studio makes them editable
  const linked = (text, href) => ({ text, href })
  // one analytics tool: its name, then what it does with a link to its own policy
  const tool = (name, text, label, href) => [{ text: name, bold: true }, { text: ': ' }, ...runsWith(text, { link: linked(label, href) })]
  // the old page always showed today's date; the draft starts from when the wording was last saved
  const saved = row.updatedAt.toISOString().slice(0, 10)

  return {
    title: 'Privacy Policy',
    path: '/privacy-policy',
    doc: {
      ...emptyDocument('pops'),
      seo: { title: 'Privacy Policy', description: 'How The Pops Orchestra collects, uses and protects your information.', image: null },
      blocks: [
        block(
          'document',
          {},
          {
            eyebrow: t('privacy_hero_eyebrow'),
            heading: t('privacy_hero_heading'),
            intro: t('privacy_hero_intro'),
            body: [
              h3(t('privacy_who_heading')),
              p(
                runsWith(t('privacy_who_body'), {
                  website: linked(t('privacy_who_website_link'), 'https://thepopsorchestra.org'),
                  builder: linked(t('privacy_who_builder_link'), 'https://sqysh.io?lead_source=the_pops_orchestra')
                })
              ),
              h3(t('privacy_forms_heading')),
              p(t('privacy_forms_body')),
              h3(t('privacy_dont_heading')),
              ul(list('privacy_dont_items')),
              h3(t('privacy_tickets_heading')),
              p(t('privacy_tickets_body')),
              h3(t('privacy_basics_heading')),
              p(t('privacy_basics_body')),
              h3(t('privacy_analytics_heading')),
              p(t('privacy_analytics_intro')),
              ul([
                tool(t('privacy_analytics_ga_name'), t('privacy_analytics_ga_text'), t('privacy_analytics_ga_link'), 'https://policies.google.com/privacy'),
                tool(t('privacy_analytics_meta_name'), t('privacy_analytics_meta_text'), t('privacy_analytics_meta_link'), 'https://www.facebook.com/privacy/policy')
              ]),
              p(t('privacy_analytics_outro')),
              h3(t('privacy_photos_heading')),
              p(t('privacy_photos_body')),
              h3(t('privacy_security_heading')),
              p(t('privacy_security_body')),
              h3(t('privacy_questions_heading')),
              p(
                runsWith(t('privacy_questions_body'), {
                  email: linked(t('privacy_questions_email_link'), 'mailto:info@thepopsorchestra.org'),
                  phone: linked(t('privacy_questions_phone_link'), 'tel:941-926-7677')
                })
              ),
              h3(t('privacy_updates_heading')),
              p(t('privacy_updates_body'))
            ],
            updated: t('privacy_last_updated', { date: longDate(saved).replace(/^\w+, /, '') })
          },
          { decor: { ...newBlock('document').decor, backdrop: { src: '/images/bio-bg.webp', alt: '' } } }
        )
      ]
    }
  }
}
