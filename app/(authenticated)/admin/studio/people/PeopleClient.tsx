'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { orderPeople } from '@/lib/actions/team/orderPeople'
import { TableFilterPills, TableSearch } from '@/app/(authenticated)/admin/_components/table'
import { StudioTabs } from '../_components/StudioTabs'
import { SqyshTour } from '@/components/studio/tour/SqyshTour'
import { PEOPLE_TOUR } from '@/components/studio/tour/steps'
import { PersonListRow } from './_components/PersonListRow'
import { GROUPS, type Group } from './groups'

export interface PersonRow {
  id: string
  name: string
  position: string
  role: Group
  photo: string
  shown: boolean
}

const NOTE =
  'Everyone on the Board Members, Musicians and Staff pages, in the order they show. Drag a name, or use its arrows, to move it; the new order is saved straight away.'

/** Studio's People screen: one group at a time, in its order, which can be changed by dragging. */
export function PeopleClient({ people, studio }: { people: PersonRow[]; studio: boolean }) {
  const router = useRouter()
  const initial = (useSearchParams().get('group') as Group | null) ?? 'MUSICIAN'
  const [group, setGroup] = useState<Group>(GROUPS.some((g) => g.key === initial) ? initial : 'MUSICIAN')
  const [search, setSearch] = useState('')
  const [order, setOrder] = useState(people)
  const [dragging, setDragging] = useState<string | null>(null)
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null)
  const [pending, startTransition] = useTransition()

  const inGroup = useMemo(() => order.filter((p) => p.role === group), [order, group])
  const term = search.trim().toLowerCase()
  const shown = term ? inGroup.filter((p) => `${p.name} ${p.position}`.toLowerCase().includes(term)) : inGroup
  const count = (g: Group) => order.filter((p) => p.role === g).length

  /** Moves one person to `to` within the group, and saves the group's new order. */
  const move = (id: string, to: number) => {
    const list = [...inGroup]
    const from = list.findIndex((p) => p.id === id)
    if (from === -1 || to < 0 || to >= list.length || from === to) return
    const [person] = list.splice(from, 1)
    list.splice(to, 0, person)
    const others = order.filter((p) => p.role !== group)
    setOrder([...others, ...list])
    startTransition(async () => {
      const result = await orderPeople(
        group,
        list.map((p) => p.id)
      )
      if (result.success === false) {
        setOrder(order)
        setMessage({ text: result.error, error: true })
        return
      }
      setMessage({ text: `Order saved. ${person.name} is now number ${to + 1}.` })
      router.refresh()
    })
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <SqyshTour tour="people" steps={PEOPLE_TOUR} />
      {studio && <StudioTabs active="people" />}
      <div className="flex min-h-0 flex-1 flex-col border border-neutral-300 bg-white text-sm">
        <div className="flex shrink-0 flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-neutral-300 px-4 py-3">
          <div className="flex items-baseline gap-4">
            <h1 className="text-base font-semibold text-neutral-900">STUDIO · PEOPLE</h1>
            <span className="text-xs text-neutral-600 tabular-nums">
              <strong className="text-neutral-900">{order.length}</strong> people
            </span>
          </div>
          <button
            type="button"
            onClick={() => router.push(`/admin/studio/people/new?group=${group}`)}
            className="h-9 bg-blaze px-4 text-xs font-semibold text-white hover:bg-blazehover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2"
          >
            + Add Person
          </button>
        </div>
        <p
          role="status"
          className={`shrink-0 border-b border-neutral-200 px-4 py-2 text-xs ${message?.error ? 'bg-red-50 text-red-800' : 'bg-sky-50 text-sky-900'}`}
        >
          {message?.text ?? NOTE}
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-neutral-200 px-4 py-2.5">
          <TableSearch value={search} onChange={setSearch} placeholder="Search people..." />
          <div className="ml-auto">
            <TableFilterPills
              options={GROUPS.map((g) => ({ label: `${g.label} (${count(g.key)})`, value: g.key }))}
              active={group}
              onChange={(value) => {
                setGroup(value as Group)
                setMessage(null)
              }}
            />
          </div>
        </div>

        <ol aria-label={`${GROUPS.find((g) => g.key === group)?.label}, in order`} className="min-h-0 flex-1 overflow-y-auto">
          {shown.map((person) => {
            const index = inGroup.indexOf(person)
            return (
              <PersonListRow
                key={person.id}
                person={person}
                index={index}
                last={index === inGroup.length - 1}
                // reordering a searched list would be confusing; clear the search to move people
                movable={!term && !pending}
                dragging={dragging === person.id}
                onDragStart={() => setDragging(person.id)}
                onDragEnd={() => setDragging(null)}
                onDropOn={() => dragging && move(dragging, index)}
                onMove={(by) => move(person.id, index + by)}
              />
            )
          })}
          {shown.length === 0 && <li className="px-4 py-10 text-center text-neutral-500">No one matches “{search}”.</li>}
        </ol>
      </div>
    </div>
  )
}
