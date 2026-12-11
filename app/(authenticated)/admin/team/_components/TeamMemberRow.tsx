'use client'

import { GripVertical, Pencil } from 'lucide-react'
import type { TeamMember } from '@prisma/client'
import { COL } from '@/app/lib/constants/team-member.constants'
import { Role } from '@/app/types/entities/team-member'
import type { TeamDrag } from './useTeamOrder'
import { StatusBadge } from '@/app/(authenticated)/admin/_components/StatusBadge'

interface Props {
  member: TeamMember
  role: Role
  /** Position in the group, from 0. */
  i: number
  /** Dragging is off while the group is being searched. */
  searching: boolean
  canEdit: boolean
  drag: TeamDrag
  onEdit: (member: TeamMember) => void
}

/** One person: drag handle, name and place in the order, position, Live or Hidden, and the edit pencil. */
export function TeamMemberRow({ member, role, i, searching, canEdit, drag, onEdit }: Props) {
  const {
    draggedId,
    draggedRole,
    dragOverId,
    dragPosition,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragLeave,
    resetDrag
  } = drag
  return (
    <div
      draggable={!searching}
      onDragStart={(e) => handleDragStart(e, member.id, role, i)}
      onDragOver={(e) => handleDragOver(e, member.id, i)}
      onDragLeave={handleDragLeave}
      onDrop={(e) => handleDrop(e, member.id, role)}
      onDragEnd={resetDrag}
      className={`relative grid ${COL} items-center gap-2 px-4 py-3 border-b border-neutral-200 last:border-0 transition-colors group ${
        draggedId === member.id
          ? 'opacity-40'
          : searching
            ? 'hover:bg-neutral-50'
            : 'hover:bg-neutral-50 cursor-grab active:cursor-grabbing'
      }`}
    >
      {dragOverId === member.id && draggedRole === role && dragPosition === 'top' && (
        <div className="absolute top-0 inset-x-0 flex items-center pointer-events-none z-10">
          <div className="w-1.5 h-1.5 bg-blaze shrink-0" />
          <div className="flex-1 h-0.5 bg-blaze" />
        </div>
      )}
      {dragOverId === member.id && draggedRole === role && dragPosition === 'bottom' && (
        <div className="absolute bottom-0 inset-x-0 flex items-center pointer-events-none z-10">
          <div className="w-1.5 h-1.5 bg-blaze shrink-0" />
          <div className="flex-1 h-0.5 bg-blaze" />
        </div>
      )}

      <GripVertical
        className={`w-4 h-4 shrink-0 transition-colors ${
          searching ? 'text-neutral-200' : 'text-neutral-300 group-hover:text-neutral-600'
        }`}
        aria-hidden="true"
      />

      <div className="min-w-0">
        <span className="block truncate text-neutral-900">
          {member.firstName} {member.lastName}
        </span>
        <span className="block text-neutral-500 tabular-nums">#{i + 1}</span>
      </div>

      <span className="truncate text-neutral-600">{member.position}</span>

      <div className="flex justify-end">
        <StatusBadge tone={member.isPublished ? 'emerald' : 'neutral'}>{member.isPublished ? 'Live' : 'Hidden'}</StatusBadge>
      </div>

      <div className="flex items-center justify-end">
        {canEdit && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onEdit(member)
            }}
            aria-label={`Edit ${member.firstName} ${member.lastName}`}
            className="flex items-center justify-center w-9 h-9 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}
