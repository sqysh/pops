'use client'

import Link from 'next/link'
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { StatusBadge } from '@/app/(authenticated)/admin/_components/StatusBadge'
import type { PersonRow } from '../PeopleClient'
import { groupOf } from '../groups'

const ACTION =
  'font-medium text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm'
const ARROW =
  'grid h-7 w-7 place-items-center text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-25 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze'

interface Props {
  person: PersonRow
  index: number
  last: boolean
  movable: boolean
  dragging: boolean
  onDragStart: () => void
  onDragEnd: () => void
  onDropOn: () => void
  onMove: (by: -1 | 1) => void
}

/** One person in their group's order: drag the grip, or use the arrows, to move them. */
export function PersonListRow({ person, index, last, movable, dragging, onDragStart, onDragEnd, onDropOn, onMove }: Props) {
  const editHref = `/admin/studio/people/${person.id}`
  return (
    <li
      draggable={movable}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        onDragStart()
      }}
      onDragEnd={onDragEnd}
      onDragOver={(e) => movable && e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        onDropOn()
      }}
      className={`group grid grid-cols-[1.25rem_2rem_2.5rem_minmax(0,2fr)_minmax(0,1.5fr)_6rem_4rem] items-center gap-3 border-b border-neutral-200 px-4 py-2 hover:bg-neutral-50 ${dragging ? 'opacity-40' : ''}`}
    >
      <GripVertical className={`h-4 w-4 ${movable ? 'cursor-grab text-neutral-400' : 'text-neutral-200'}`} aria-hidden="true" />
      <span className="text-xs tabular-nums text-neutral-500">{index + 1}</span>
      <div className="h-10 w-10 overflow-hidden rounded-full bg-neutral-200">
        {/* eslint-disable-next-line @next/next/no-img-element -- a thumbnail of an upload */}
        {person.photo && <img src={person.photo} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0">
        <Link
          href={editHref}
          className="block truncate font-semibold text-neutral-900 hover:text-blaze-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
        >
          {person.name}
        </Link>
        <div className="mt-0.5 flex gap-2 text-xs transition-opacity 990:opacity-0 990:group-hover:opacity-100 990:group-focus-within:opacity-100">
          <Link href={editHref} className={ACTION}>
            Edit
          </Link>
          {person.shown && (
            <>
              <span className="text-neutral-300" aria-hidden="true">
                |
              </span>
              <a href={`/${groupOf(person.role).folder}/${person.id}`} target="_blank" rel="noopener" className={ACTION}>
                View<span className="sr-only"> (opens in new tab)</span>
              </a>
            </>
          )}
        </div>
      </div>
      <span className="truncate text-neutral-600">{person.position}</span>
      <div>
        <StatusBadge tone={person.shown ? 'emerald' : 'neutral'}>{person.shown ? 'Shown' : 'Hidden'}</StatusBadge>
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          disabled={!movable || index === 0}
          onClick={() => onMove(-1)}
          aria-label={`Move ${person.name} up`}
          className={ARROW}
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={!movable || last}
          onClick={() => onMove(1)}
          aria-label={`Move ${person.name} down`}
          className={ARROW}
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}
