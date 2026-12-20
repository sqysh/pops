'use client'

import TeamMemberList from '@/app/(public)/_components/TeamMemberList'
import { SectionLabel } from '@/app/(public)/_components/SectionLabel'
import type { BlockContent } from '@/lib/studio/define'
import type { people } from '@/lib/studio/blocks'
import { TEAM_FOLDERS, type TeamGroup } from '@/lib/studio/live'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof people>

const TEAM_NAMES: Record<TeamGroup, string> = { STAFF: 'Staff', MUSICIAN: 'Musicians', BOARD_MEMBER: 'Board members' }

/**
 * A team from the admin's Team page, as the staff, musicians and board
 * members pages show it: portraits in a grid, each opening its profile.
 */
export function People({ block, live }: BlockProps) {
  const c = block.content as Content
  const group = (c.group in TEAM_FOLDERS ? c.group : 'STAFF') as TeamGroup
  const members = live?.team?.[group] ?? []

  return (
    <>
      {(c.heading || c.intro) && (
        <div className="max-w-7xl mx-auto px-4 430:px-6 pt-12">
          {c.heading && <SectionLabel className="mb-4">{c.heading}</SectionLabel>}
          {c.intro && <p className="max-w-2xl font-lato text-sm 430:text-base text-white/70 leading-relaxed">{c.intro}</p>}
        </div>
      )}
      <TeamMemberList members={members} folder={TEAM_FOLDERS[group]} label={`${c.heading || TEAM_NAMES[group]} team members`} />
    </>
  )
}
