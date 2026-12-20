'use client'

import TeamMemberGrid from '@/app/(public)/_components/TeamMemberGrid'

export const BoardMembersClient = ({ data, content }: { data: any; content?: unknown }) => {
  const sortedBoardMembers = [...data].sort((a, b) => a.displayOrder - b.displayOrder)

  return (
    // the grid draws the page's <main id="main-content">; a second one here would confuse "skip to content"
    <div>
      <TeamMemberGrid content={content} teamMembers={sortedBoardMembers} headingId="board-members-heading" role="board-members" />
    </div>
  )
}
