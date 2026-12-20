'use client'

import TeamMemberList from './TeamMemberList'
import type { TeamMember } from '@prisma/client'
import CompactPageHero from '../../(public)/_components/CompactPageHero'
import { pageCopy } from '@/lib/page-content/copy'
import { TEAM_PAGES, type TeamRole } from './TeamMemberPages'

interface Props {
  content?: unknown
  teamMembers: TeamMember[]
  headingId: string
  role: TeamRole
}

export default function TeamMemberGrid({ content, teamMembers, headingId, role }: Props) {
  const { defs, prefix } = TEAM_PAGES[role]
  const { t } = pageCopy(content, defs)
  const heading = t(`${prefix}_hero_heading`)

  return (
    <main id="main-content">
      <CompactPageHero
        homeLabel={t(`${prefix}_hero_home_crumb`)}
        breadcrumbLabel={t(`${prefix}_sr_breadcrumb`)}
        breadcrumb={t(`${prefix}_hero_breadcrumb`)}
        eyebrow={t(`${prefix}_hero_eyebrow`)}
        heading={heading}
        description={t(`${prefix}_hero_description`)}
      />
      <TeamMemberList members={teamMembers} folder={role} label={t(`${prefix}_sr_member_list`, { heading })} labelledBy={headingId} />
    </main>
  )
}
