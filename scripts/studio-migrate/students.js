import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { richFromParagraphs } from '../../lib/studio/rich-text.ts'
import { block, item, link } from './helpers.js'

/* ── Student performers and student scholarships: the same layout, a story beside a photo ── */

/** The page's hero and its story; the photos and the button's link were written into the page's code, and Studio makes them changeable. */
const studentPage = ({ t, prefix, title, path, seo, photo, sectionHeading, facts, trust }) => ({
  title,
  path,
  doc: {
    ...emptyDocument('pops'),
    seo: { ...seo, image: null },
    blocks: [
      block('pageHeader', { background: 'plain' }, {
        crumb: t(`${prefix}_breadcrumb`),
        eyebrow: t(`${prefix}_eyebrow`),
        heading: t(`${prefix}_heading`),
        description: t(`${prefix}_subheading`)
      }),
      block('textImage', { side: 'left', frame: 'bleed' }, {
        eyebrow: t(`${prefix}_section_eyebrow`),
        heading: sectionHeading,
        body: richFromParagraphs([t(`${prefix}_paragraph`)]),
        trust,
        link: link(t(`${prefix}_donation_button`), '/donate'),
        image: { src: photo, alt: t(`${prefix}_image_alt`) },
        facts: facts.map(([label, value]) => item({ label, value })),
        badges: [1, 2].map((n) => item({ value: t(`${prefix}_stat_${n}_value`), label: t(`${prefix}_stat_${n}_label`) }))
      })
    ]
  }
})

export async function studentPerformers(content) {
  const { pageContent } = await import('../../lib/constants/page-content/student-performers.ts')
  const { t } = pageCopy(content, pageContent)
  return studentPage({
    t,
    prefix: 'student_performers',
    title: 'Student Performers',
    path: '/student-performers',
    seo: { title: 'Student Performers', description: 'Learn about student performance opportunities with The Pops Orchestra of Bradenton and Sarasota.' },
    photo: '/images/edu-1.jpg',
    sectionHeading: t('student_performers_section_heading'),
    facts: [1, 2, 3, 4].map((n) => [t(`student_performers_meta_${n}_label`), t(`student_performers_meta_${n}_value`)]),
    trust: []
  })
}

export async function studentScholarships(content) {
  const { pageContent } = await import('../../lib/constants/page-content/student-scholarships.ts')
  const { t } = pageCopy(content, pageContent)
  return studentPage({
    t,
    prefix: 'scholarships',
    title: 'Student Scholarships',
    path: '/student-scholarships',
    seo: { title: 'Student Scholarships', description: 'Learn about music scholarships for students from The Pops Orchestra of Bradenton and Sarasota.' },
    photo: '/images/m-9.jpg',
    // this page repeats its main heading over the story
    sectionHeading: t('scholarships_heading'),
    facts: [1, 2, 3].map((n) => [t(`scholarships_card_${n}_title`), t(`scholarships_card_${n}_description`)]),
    trust: [t('scholarships_trust_badge_1'), t('scholarships_trust_badge_2')].filter(Boolean)
  })
}
