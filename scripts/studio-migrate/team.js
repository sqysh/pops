import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block } from './helpers.js'

/* ── Staff, musicians and board members: the same page, each with its own team ── */

const teamPage = async ({ content, slug, prefix, group, title, description }) => {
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
          eyebrow: t(`${prefix}_hero_eyebrow`),
          heading: t(`${prefix}_hero_heading`),
          description: t(`${prefix}_hero_description`)
        }),
        // the team itself comes from the Team page in the admin, as it does now
        block('people', { layout: 'grid', source: 'live' }, { group })
      ]
    }
  }
}

export const staff = (content) =>
  teamPage({ content, slug: 'staff', prefix: 'staff', group: 'STAFF', title: 'Staff', description: 'Meet the staff who run The Pops Orchestra of Bradenton and Sarasota.' })

export const musicians = (content) =>
  teamPage({ content, slug: 'musicians', prefix: 'musicians', group: 'MUSICIAN', title: 'Musicians', description: 'Meet the professional musicians of The Pops Orchestra of Bradenton and Sarasota.' })

export const boardMembers = (content) =>
  teamPage({
    content,
    slug: 'board-members',
    prefix: 'board_members',
    group: 'BOARD_MEMBER',
    title: 'Board Members',
    description: 'Meet the board members who guide The Pops Orchestra of Bradenton and Sarasota.'
  })
