import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block, link } from './helpers.js'

/* ── Home ─────────────────────────────────────────────── */

// the stored wording has the old typo; the orchestra's address is thepopsorchestra.org
const fixEmail = (text) => text.replace(/@popsorchestra\.org/gi, '@thepopsorchestra.org')

export async function home(content, _row, contentOf = async () => []) {
  const { pageContent } = await import('../../lib/constants/page-content/home.ts')
  const { pageContent: bashContent } = await import('../../lib/constants/page-content/bubbles-bash.ts')
  const { t, list } = pageCopy(content, pageContent)
  // the Bubbles Bash band reads the event's own wording, as the home page does now
  const bash = pageCopy(await contentOf('bubbles-bash'), bashContent).t

  return {
    title: 'Home',
    path: '/',
    doc: {
      ...emptyDocument('pops'),
      seo: { title: 'The Pops Orchestra of Bradenton and Sarasota', description: '', image: null },
      blocks: [
        block('hero', { layout: 'video' }, {
          heading: t('hero_heading'),
          subheading: t('hero_subheading'),
          primary: link(t('hero_btnText'), '/concerts')
        }),
        // shows only while Bubbles Bash is live, as now
        block('cta', { style: 'band' }, {
          eyebrow: bash('bash_promo_eyebrow'),
          heading: bash('bash_title'),
          note: bash('bash_date'),
          body: bash('bash_promo_description'),
          primary: link(bash('bash_promo_button'), '/bubbles-bash')
        }),
        // the season's concerts now come from CueBox, with CueBox's artwork; Bubbles Bash has its own band above
        block('concerts', { layout: 'lineup' }, {
          source: 'season',
          limit: 'all',
          skip: ['Bubbles Bash'],
          eyebrow: t('season_eyebrow'),
          titleImage: { src: '/images/like-no-other.png', alt: t('season_title_image_alt') },
          taglines: list('season_taglines'),
          intro: t('season_intro'),
          heading: t('season_lineup_heading')
        }),
        block('contact', { layout: 'cards' }, {
          label: t('question_eyebrow'),
          closing: t('question_heading'),
          body: t('question_subheading'),
          emailTitle: t('question_email_title'),
          emailText: t('question_email_description'),
          email: fixEmail(t('question_email_detail')),
          phoneTitle: t('question_phone_title'),
          phoneText: t('question_phone_description'),
          phone: t('question_phone_detail'),
          addressTitle: t('question_address_title'),
          addressText: t('question_address_description'),
          address: t('question_address_detail').replace(/\s*\n\s*/g, ', '),
          button: link(t('question_buttonText'), '/contact'),
          image: { src: '/images/home-question.webp', alt: '' }
        }),
        // active sponsors from the admin, largest gift first, as now
        block('logos', { layout: 'scroll', source: 'live' }, {
          eyebrow: t('sponsors_eyebrow'),
          heading: t('sponsors_heading'),
          intro: t('sponsors_subheading')
        }),
        block('cta', { style: 'photo' }, {
          eyebrow: t('contact_eyebrow'),
          heading: t('contact_heading'),
          body: t('contact_subheading'),
          // /connect-with-us only forwards there
          primary: link(t('contact_buttonText'), t('contact_buttonHref') === '/connect-with-us' ? '/subscribe' : t('contact_buttonHref')),
          note: t('contact_note'),
          image: { src: '/images/m-2.webp', alt: '' }
        }),
        // published testimonials and upcoming events from the admin; each shows only while it has some
        block('testimonials', { layout: 'carousel' }, { count: 'all', eyebrow: t('testimonials_eyebrow'), heading: t('testimonials_heading') }),
        block('events', { layout: 'list', source: 'live' }, { eyebrow: t('events_eyebrow'), heading: t('events_heading') }),
        block('news', { layout: 'featured' }, {
          count: '3',
          eyebrow: t('news_eyebrow'),
          heading: t('news_heading'),
          all: link(t('news_all_link_text'), '/news'),
          readMore: t('news_read_more')
        })
      ]
    }
  }
}
