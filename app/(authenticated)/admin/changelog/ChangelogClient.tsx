'use client'

import { useState } from 'react'
import { useTableFilter } from '@/lib/hooks/useTableFilter'
import { CHANGELOG, type ChangeType } from '@/lib/constants/changelog.constants'
import { SQYSH_EMAIL } from '@/lib/constants/sqysh'
import { TableEmptyState, TableFilterPills, TableSearch, TableShell } from '../_components/table'
import { CHANGELOG_COL, ChangelogEntryRow, releaseDate, TYPE_CONFIG } from './_components/ChangelogEntryRow'

const COLUMNS = [
  { key: 'version', label: 'Version' },
  { key: null, label: 'What changed' },
  { key: null, label: 'Changes' },
  { key: 'date', label: 'Date' }
]

const TYPES = Object.keys(TYPE_CONFIG) as ChangeType[]

// each release with its changes' words to search, and its place in the list (newest first)
const ROWS = CHANGELOG.map((entry, i) => ({ ...entry, order: CHANGELOG.length - i, words: entry.changes.map((c) => c.text).join(' ') }))

const changesOf = (type: ChangeType) => CHANGELOG.reduce((n, e) => n + e.changes.filter((c) => c.type === type).length, 0)

/** The admin's Changelog: what changed on the website in each release, newest first, like the admin's other lists. */
export function ChangelogClient() {
  const [typeFilter, setTypeFilter] = useState('ALL')

  const { filtered, search, setSearch, sortKey, sortDir, toggleSort, clearFilters, isFiltered } = useTableFilter({
    data: ROWS,
    searchKeys: ['version', 'summary', 'words'],
    defaultSortKey: 'version',
    defaultSortDir: 'desc',
    sortConfigs: {
      version: { getValue: (e) => e.order },
      date: { getValue: (e) => releaseDate(e.date).getTime() }
    }
  })

  const shown = filtered.filter((e) => typeFilter === 'ALL' || e.changes.some((c) => c.type === typeFilter))

  return (
    <TableShell
      label="CHANGELOG"
      count={CHANGELOG.length}
      pills={TYPES.map((type) => ({ label: TYPE_CONFIG[type].label, value: changesOf(type) }))}
      note={
        <>
          What changed on the website in each release, newest first. Click a release to see its changes. Questions?{' '}
          <a href={`mailto:${SQYSH_EMAIL}`} className="font-medium underline underline-offset-2 hover:text-sky-700">
            Email Sqysh
          </a>
          .
        </>
      }
      toolbar={
        <>
          <TableSearch value={search} onChange={setSearch} placeholder="Search changes..." />
          <div className="ml-auto">
            <TableFilterPills
              options={[{ label: 'All', value: 'ALL' }, ...TYPES.map((type) => ({ label: TYPE_CONFIG[type].label, value: type }))]}
              active={typeFilter}
              onChange={setTypeFilter}
            />
          </div>
        </>
      }
      columns={COLUMNS}
      colClass={CHANGELOG_COL}
      sortKey={sortKey}
      sortDir={sortDir}
      toggleSort={toggleSort}
      filteredCount={shown.length}
      totalCount={CHANGELOG.length}
      empty={
        <TableEmptyState
          noun="releases"
          isFiltered={isFiltered || typeFilter !== 'ALL'}
          onClear={() => {
            clearFilters()
            setTypeFilter('ALL')
          }}
        />
      }
    >
      {shown.map((entry) => (
        <ChangelogEntryRow key={entry.version} entry={entry} latest={entry.version === CHANGELOG[0].version} />
      ))}
    </TableShell>
  )
}
