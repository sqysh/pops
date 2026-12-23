'use client'

import { useState } from 'react'
import type { Log } from '@prisma/client'
import { useTableFilter } from '@/lib/hooks/useTableFilter'
import { TableEmptyState, TableFilterPills, TableSearch, TableShell } from '../../_components/table'
import { RefreshButton } from '../_components/RefreshButton'
import { LEVELS, LOG_COL, LogRow } from './_components/LogRow'
import { LogDrawer } from './_components/LogDrawer'

const COLUMNS = [
  { key: 'level', label: 'Level' },
  { key: null, label: 'Message' },
  { key: 'createdAt', label: 'Logged' }
]

// errors first when sorting by level
const LEVEL_ORDER = Object.keys(LEVELS)

/** The super user's logs: the latest entries the site wrote, newest first, like the admin's other lists. */
export default function LogsClient({ logs }: { logs: Log[] }) {
  const [selected, setSelected] = useState<Log | null>(null)
  const [levelFilter, setLevelFilter] = useState('ALL')

  const { filtered, search, setSearch, sortKey, sortDir, toggleSort, clearFilters, isFiltered } = useTableFilter({
    data: logs,
    searchKeys: ['message'],
    defaultSortKey: 'createdAt',
    defaultSortDir: 'desc',
    sortConfigs: {
      level: { getValue: (l) => LEVEL_ORDER.indexOf(l.level) },
      createdAt: { getValue: (l) => new Date(l.createdAt).getTime() }
    }
  })

  const shown = filtered.filter((l) => levelFilter === 'ALL' || l.level === levelFilter)
  const countOf = (level: string) => logs.filter((l) => l.level === level).length
  const errorCount = countOf('error')

  return (
    <>
      <LogDrawer key={selected?.id ?? 'none'} log={selected} onClose={() => setSelected(null)} />

      <TableShell
        label="Logs"
        count={logs.length}
        pills={[
          { label: 'Errors', value: errorCount, accent: errorCount > 0 },
          { label: 'Warnings', value: countOf('warn') },
          { label: 'Info', value: countOf('info') }
        ]}
        note="The 500 most recent entries the site wrote. Click one to see its details."
        toolbar={
          <>
            <TableSearch value={search} onChange={setSearch} placeholder="Search logs..." />
            <div className="ml-auto flex items-center gap-2">
              <TableFilterPills
                options={[
                  { label: 'All', value: 'ALL' },
                  ...Object.entries(LEVELS).map(([value, { label }]) => ({ label, value }))
                ]}
                active={levelFilter}
                onChange={setLevelFilter}
              />
              <RefreshButton className="h-9 px-3 border border-neutral-300 bg-white font-medium text-neutral-700 hover:bg-neutral-100" />
            </div>
          </>
        }
        columns={COLUMNS}
        colClass={LOG_COL}
        sortKey={sortKey}
        sortDir={sortDir}
        toggleSort={toggleSort}
        filteredCount={shown.length}
        totalCount={logs.length}
        empty={
          <TableEmptyState
            noun="logs"
            isFiltered={isFiltered || levelFilter !== 'ALL'}
            onClear={() => {
              clearFilters()
              setLevelFilter('ALL')
            }}
          />
        }
      >
        {shown.map((log, i) => (
          <LogRow key={log.id} log={log} index={i} onClick={setSelected} />
        ))}
      </TableShell>
    </>
  )
}
