'use client'

import { useMemo, useState } from 'react'
import { useTableFilter } from '@/lib/hooks/useTableFilter'
import { TableEmptyState, TableFilterPills, TableSearch, TableShell } from '../../_components/table'
import { RefreshButton } from '../_components/RefreshButton'
import { ACTIVITY_COL, ActivityRow } from './_components/ActivityRow'
import { ActivityDrawer } from './_components/ActivityDrawer'
import type { ActivityEntry } from './_lib/activity'

const COLUMNS = [
  { key: 'name', label: 'Who' },
  { key: 'role', label: 'Kind' },
  { key: null, label: 'What they did' },
  { key: 'at', label: 'When' }
]

const WHO_OPTIONS = [
  { label: 'All', value: 'ALL' },
  { label: 'Staff', value: 'STAFF' },
  { label: 'Visitors', value: 'VISITOR' }
]

/** Everything people did on the site, staff and visitors, newest first, like the admin's other lists. */
export default function ActivityClient({ entries }: { entries: ActivityEntry[] }) {
  const [selected, setSelected] = useState<ActivityEntry | null>(null)
  const [whoFilter, setWhoFilter] = useState('ALL')

  // the person's name and email at the top level, so the search can find them
  const rows = useMemo(
    () => entries.map((e) => ({ ...e, name: e.actor.name, email: e.actor.email ?? '', role: e.actor.role })),
    [entries]
  )

  const { filtered, search, setSearch, sortKey, sortDir, toggleSort, clearFilters, isFiltered } = useTableFilter({
    data: rows,
    searchKeys: ['name', 'email', 'summary', 'action'],
    defaultSortKey: 'at',
    defaultSortDir: 'desc',
    sortConfigs: {
      name: { getValue: (e) => e.name.toLowerCase() },
      role: { getValue: (e) => e.role },
      at: { getValue: (e) => new Date(e.at).getTime() }
    }
  })

  const isVisitor = (e: ActivityEntry) => e.actor.role === 'VISITOR'
  const shown = filtered.filter((e) => whoFilter === 'ALL' || (whoFilter === 'VISITOR') === isVisitor(e))
  const visitorCount = entries.filter(isVisitor).length
  const people = new Set(entries.filter((e) => !isVisitor(e)).map((e) => e.actor.email ?? e.actor.name)).size

  return (
    <>
      <ActivityDrawer key={selected?.id ?? 'none'} entry={selected} onClose={() => setSelected(null)} />

      <TableShell
        label="Activity"
        count={entries.length}
        pills={[
          { label: 'By staff', value: entries.length - visitorCount },
          { label: 'By visitors', value: visitorCount },
          { label: people === 1 ? 'Staff member' : 'Staff members', value: people }
        ]}
        note="What people did on the site: sign-ins, publishing, replies, deletions, and every form a visitor sent. The 1,000 most recent, from when this list began. Click one to see its details."
        toolbar={
          <>
            <TableSearch value={search} onChange={setSearch} placeholder="Search people or actions..." />
            <div className="ml-auto flex items-center gap-2">
              <TableFilterPills options={WHO_OPTIONS} active={whoFilter} onChange={setWhoFilter} />
              <RefreshButton className="h-9 px-3 border border-neutral-300 bg-white font-medium text-neutral-700 hover:bg-neutral-100" />
            </div>
          </>
        }
        columns={COLUMNS}
        colClass={ACTIVITY_COL}
        sortKey={sortKey}
        sortDir={sortDir}
        toggleSort={toggleSort}
        filteredCount={shown.length}
        totalCount={entries.length}
        empty={
          <TableEmptyState
            noun="activity"
            isFiltered={isFiltered || whoFilter !== 'ALL'}
            onClear={() => {
              clearFilters()
              setWhoFilter('ALL')
            }}
          />
        }
      >
        {shown.map((entry, i) => (
          <ActivityRow key={entry.id} entry={entry} index={i} onClick={setSelected} />
        ))}
      </TableShell>
    </>
  )
}
