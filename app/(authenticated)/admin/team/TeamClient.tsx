'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import type { TeamMember } from '@prisma/client'
import { ROLES, TeamClientProps } from '@/app/types/entities/team-member'
import { TeamMemberDrawer } from '@/app/(authenticated)/admin/team/_components/TeamMemberDrawer'
import { TeamColumn } from './_components/TeamColumn'
import { TeamHeader } from './_components/TeamHeader'
import { useTeamOrder } from './_components/useTeamOrder'

export default function TeamClient({ teamMembers }: TeamClientProps) {
  const searchParams = useSearchParams()
  const { lists, isLoading, dirty, error, handleSave, drag } = useTeamOrder(teamMembers)

  const [editingMember, setEditingMember] = useState<TeamMember | null | 'new'>(() => {
    const id = searchParams.get('id')
    if (!id) return null
    return teamMembers.find((m) => m.id === id) ?? null
  })

  return (
    <>
      {editingMember !== null && (
        <TeamMemberDrawer
          key={editingMember === 'new' ? 'new' : editingMember.id}
          open
          onClose={() => setEditingMember(null)}
          member={editingMember === 'new' ? null : editingMember}
        />
      )}

      <div className="flex flex-col h-full min-h-125 bg-neutral-200 text-sm">
        <TeamHeader
          lists={lists}
          isLoading={isLoading}
          dirty={dirty}
          error={error}
          onNew={() => setEditingMember('new')}
          onSave={handleSave}
        />

        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden gap-px bg-neutral-300 border-y border-neutral-300">
          {ROLES.map((role) => (
            <TeamColumn key={role} role={role} members={lists[role]} drag={drag} onEdit={setEditingMember} />
          ))}
        </div>
      </div>
    </>
  )
}
