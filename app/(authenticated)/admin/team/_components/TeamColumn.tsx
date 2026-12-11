'use client'

import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { useSession } from 'next-auth/react'
import type { TeamMember } from '@prisma/client'
import { COL } from '@/app/lib/constants/team-member.constants'
import { PROTECTED_TEAM_MEMBER_ID as PROTECTED_MEMBER_ID } from '@/app/lib/auth/permissions'
import { Role, ROLE_LABELS } from '@/app/types/entities/team-member'
import { TeamMemberRow } from './TeamMemberRow'
import type { TeamDrag } from './useTeamOrder'

interface Props {
  role: Role
  members: TeamMember[]
  drag: TeamDrag
  onEdit: (member: TeamMember) => void
}

/** One group (board, staff or musicians): its own search, and its people in order. */
export function TeamColumn({ role, members, drag, onEdit }: Props) {
  const session = useSession()
  const [search, setSearch] = useState('')
  const q = search.toLowerCase().trim()
  const searching = q.length > 0
  const filtered = searching
    ? members.filter((m) => `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) || m.position.toLowerCase().includes(q))
    : members

  return (
    <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-white">
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-neutral-200">
        <h2 className="font-semibold text-neutral-900">{ROLE_LABELS[role]}</h2>
        <span className="text-neutral-500 tabular-nums">{members.length}</span>
      </div>

      <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-b border-neutral-200">
        <Search className="w-4 h-4 shrink-0 text-neutral-400" aria-hidden="true" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${ROLE_LABELS[role].toLowerCase()}`}
          aria-label={`Search ${ROLE_LABELS[role]}`}
          className="flex-1 min-w-0 bg-transparent text-neutral-900 placeholder:text-neutral-400 outline-none"
        />
        {searching && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label={`Clear ${ROLE_LABELS[role]} search`}
            className="shrink-0 text-neutral-400 hover:text-neutral-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className={`shrink-0 grid ${COL} items-center gap-2 px-4 py-2 border-b border-neutral-200 bg-neutral-50`}>
        <span aria-hidden="true" />
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">Name</span>
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">Position</span>
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500 text-right">Status</span>
        <span />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="flex items-center justify-center h-32 px-4 text-center text-neutral-500">
            {searching ? 'Nobody matches that search.' : 'No one in this group yet.'}
          </p>
        ) : (
          filtered.map((member, i) => (
            <TeamMemberRow
              key={member.id}
              member={member}
              role={role}
              i={i}
              searching={searching}
              canEdit={member.id !== PROTECTED_MEMBER_ID || session.data?.user?.role === 'SUPER_USER'}
              drag={drag}
              onEdit={onEdit}
            />
          ))
        )}
      </div>
    </div>
  )
}
