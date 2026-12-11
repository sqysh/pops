'use client'

import { AlertCircle, Info, Loader2, Plus } from 'lucide-react'
import type { TeamMember } from '@prisma/client'
import { Role, ROLE_LABELS, ROLES } from '@/app/types/entities/team-member'

interface Props {
  lists: Record<Role, TeamMember[]>
  isLoading: boolean
  dirty: boolean
  error: string | null
  onNew: () => void
  onSave: () => void
}

/** The title and counts, New member and Save order, and a line saying what to do next (or what went wrong). */
export function TeamHeader({ lists, isLoading, dirty, error, onNew, onSave: handleSave }: Props) {
  const totalCount = Object.values(lists).flat().length
  return (
    <div className="shrink-0 bg-white border-b border-neutral-300">
      <div className="flex items-center justify-between gap-4 px-6 py-4 flex-wrap">
        <div>
          <h1 className="text-lg font-semibold text-neutral-900">Team</h1>
          <p className="text-neutral-600 mt-0.5">
            {totalCount} total · {ROLES.map((role) => `${lists[role].length} ${ROLE_LABELS[role].toLowerCase()}`).join(' · ')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNew}
            className="inline-flex items-center gap-2 h-9 px-4 border border-neutral-300 bg-white font-medium text-neutral-800 hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            New member
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isLoading || !dirty}
            className="inline-flex items-center gap-2 h-9 px-4 bg-blaze hover:bg-blazehover text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          >
            {isLoading && <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />}
            {isLoading ? 'Saving...' : 'Save order'}
          </button>
        </div>
      </div>

      {dirty ? (
        <p
          role="status"
          className="flex items-start gap-2 px-6 py-2.5 border-t border-amber-200 bg-amber-50 text-amber-900 leading-relaxed"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>You have moved people around. Choose Save order, or the new order will be lost.</span>
        </p>
      ) : (
        <p className="flex items-start gap-2 px-6 py-2.5 border-t border-neutral-200 bg-neutral-50 text-neutral-600 leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-neutral-400" aria-hidden="true" />
          <span>
            Drag people to reorder them within a group, then choose Save order. The pencil opens someone&apos;s details.
            Reordering is turned off while a search box has something in it.
          </span>
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 px-6 py-2.5 border-t border-red-200 bg-red-50 text-red-800 leading-relaxed"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
