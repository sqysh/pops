'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { TeamMember } from '@prisma/client'
import { updateTeamMembersOrder } from '@/app/lib/actions/team/updateTeamMemberOrder'
import { Role } from '@/app/types/entities/team-member'

const byOrder = (a: TeamMember, b: TeamMember) => a.displayOrder - b.displayOrder

/**
 * The three groups in display order, reordering by drag within a group, and
 * saving the new order. Nothing is saved until Save order is chosen.
 */
export function useTeamOrder(teamMembers: TeamMember[]) {
  const router = useRouter()

  const [lists, setLists] = useState<Record<Role, TeamMember[]>>({
    BOARD_MEMBER: teamMembers.filter((m) => m.role === 'BOARD_MEMBER').sort(byOrder),
    STAFF: teamMembers.filter((m) => m.role === 'STAFF').sort(byOrder),
    MUSICIAN: teamMembers.filter((m) => m.role === 'MUSICIAN').sort(byOrder)
  })

  const [isLoading, setIsLoading] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [draggedRole, setDraggedRole] = useState<Role | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const [dragPosition, setDragPosition] = useState<'top' | 'bottom' | null>(null)
  const [dragStartIndex, setDragStartIndex] = useState<number | null>(null)

  function handleDragStart(e: React.DragEvent, id: string, role: Role, index: number) {
    setDraggedId(id)
    setDraggedRole(role)
    setDragStartIndex(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  function handleDragOver(e: React.DragEvent, id: string, index: number) {
    e.preventDefault()
    if (id === draggedId) return
    setDragPosition(dragStartIndex !== null && index > dragStartIndex ? 'bottom' : 'top')
    setDragOverId(id)
  }

  function handleDrop(e: React.DragEvent, targetId: string, targetRole: Role) {
    e.preventDefault()

    if (!draggedId || draggedId === targetId || draggedRole !== targetRole) {
      resetDrag()
      return
    }

    const list = [...lists[targetRole]]
    const fromIdx = list.findIndex((m) => m.id === draggedId)
    const toIdx = list.findIndex((m) => m.id === targetId)

    if (fromIdx === -1 || toIdx === -1) {
      resetDrag()
      return
    }

    const [moved] = list.splice(fromIdx, 1)
    list.splice(toIdx, 0, moved)

    setLists((prev) => ({ ...prev, [targetRole]: list.map((m, i) => ({ ...m, displayOrder: i + 1 })) }))
    setDirty(true)
    resetDrag()
  }

  function resetDrag() {
    setDraggedId(null)
    setDraggedRole(null)
    setDragOverId(null)
    setDragPosition(null)
    setDragStartIndex(null)
  }

  function handleDragLeave(e: React.DragEvent) {
    if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
      setDragOverId(null)
      setDragPosition(null)
    }
  }

  async function handleSave() {
    setError(null)
    setIsLoading(true)

    const res = await updateTeamMembersOrder([...lists.BOARD_MEMBER, ...lists.STAFF, ...lists.MUSICIAN])

    setIsLoading(false)

    if (!res.success) {
      setError(res.error ?? 'The new order could not be saved. Please try again.')
      return
    }

    setDirty(false)
    router.refresh()
  }

  return {
    lists,
    isLoading,
    dirty,
    error,
    handleSave,
    drag: {
      draggedId,
      draggedRole,
      dragOverId,
      dragPosition,
      handleDragStart,
      handleDragOver,
      handleDrop,
      handleDragLeave,
      resetDrag
    }
  }
}

export type TeamDrag = ReturnType<typeof useTeamOrder>['drag']
