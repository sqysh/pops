'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useTableFilter } from '@/lib/hooks/useTableFilter'
import { TableEmptyState, TableFilterPills, TableSearch, TableShell } from '@/app/(authenticated)/admin/_components/TableShell'
import { formatDate } from '@/lib/utils/date.utils'

export interface StudioPageRow {
  slug: string
  title: string
  path: string
  /** published: visitors see the Studio version. draft: Studio version not live yet. old: not moved into Studio. */
  status: 'published' | 'draft' | 'old'
  /** Published, with saved changes that aren't live yet. */
  changes: boolean
  editedAt: string | null
  editedBy: string | null
}

const COL = 'grid-cols-[minmax(14rem,2fr)_minmax(8rem,1fr)_9rem_10rem]'

const COLUMNS = [
  { key: 'title', label: 'Title' },
  { key: 'path', label: 'Address' },
  { key: 'status', label: 'Status' },
  { key: 'editedAt', label: 'Last edited' }
]

const STATUS = {
  published: { label: 'Published', className: 'text-emerald-700 bg-emerald-50 ring-emerald-200', dot: 'bg-emerald-500' },
  draft: { label: 'Draft', className: 'text-sky-800 bg-sky-50 ring-sky-200', dot: 'bg-sky-500' },
  old: { label: 'Not in Studio yet', className: 'text-neutral-600 bg-neutral-100 ring-neutral-300', dot: 'bg-neutral-400' }
} as const

const STATUS_ORDER = { published: 0, draft: 1, old: 2 }

const ACTION =
  'font-medium text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm'

/** Studio's Pages screen: every page on the site, like WordPress's Pages list. */
export function StudioPagesClient({ pages }: { pages: StudioPageRow[] }) {
  const [statusFilter, setStatusFilter] = useState('ALL')

  const { filtered, search, setSearch, sortKey, sortDir, toggleSort, clearFilters, isFiltered } = useTableFilter({
    data: pages,
    searchKeys: ['title', 'path'],
    defaultSortKey: 'title',
    sortConfigs: {
      title: { getValue: (p) => p.title.toLowerCase() },
      path: { getValue: (p) => p.path },
      status: { getValue: (p) => STATUS_ORDER[p.status] },
      editedAt: { getValue: (p) => (p.editedAt ? new Date(p.editedAt).getTime() : 0) }
    }
  })

  const count = (status: StudioPageRow['status']) => pages.filter((p) => p.status === status).length
  const shown = filtered.filter((p) => statusFilter === 'ALL' || p.status === statusFilter)

  return (
    <TableShell
      label="STUDIO · PAGES"
      count={pages.length}
      pills={[
        { label: 'Published', value: count('published') },
        { label: 'Drafts', value: count('draft') }
      ]}
      note="Pages are moved into Studio one at a time. Until a page is published from Studio, visitors see the current page, and its wording is still edited in Page Content."
      toolbar={
        <>
          <TableSearch value={search} onChange={setSearch} placeholder="Search pages..." />
          <div className="ml-auto">
            <TableFilterPills
              options={[
                { label: `All (${pages.length})`, value: 'ALL' },
                { label: `Published (${count('published')})`, value: 'published' },
                { label: `Drafts (${count('draft')})`, value: 'draft' },
                { label: `Not in Studio yet (${count('old')})`, value: 'old' }
              ]}
              active={statusFilter}
              onChange={setStatusFilter}
            />
          </div>
        </>
      }
      columns={COLUMNS}
      colClass={COL}
      sortKey={sortKey}
      sortDir={sortDir}
      toggleSort={toggleSort}
      filteredCount={shown.length}
      totalCount={pages.length}
      empty={
        <TableEmptyState
          noun="pages"
          isFiltered={isFiltered || statusFilter !== 'ALL'}
          onClear={() => {
            clearFilters()
            setStatusFilter('ALL')
          }}
        />
      }
    >
      {shown.map((page) => (
        <PageRow key={page.slug} page={page} />
      ))}
    </TableShell>
  )
}

function PageRow({ page }: { page: StudioPageRow }) {
  const inStudio = page.status !== 'old'
  const editHref = inStudio ? `/admin/studio/${page.slug}` : `/admin/page-content-editor?slug=${encodeURIComponent(page.slug)}`
  const status = STATUS[page.status]

  return (
    <div
      className={`group grid ${COL} items-start gap-3 px-4 py-2.5 border-b border-neutral-200 last:border-0 hover:bg-neutral-50`}
    >
      <div className="min-w-0">
        <Link
          href={editHref}
          className="font-semibold text-neutral-900 hover:text-blaze-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
        >
          {page.title}
        </Link>

        {/* WordPress-style row actions: shown on hover or keyboard focus on wide screens, always on narrow ones */}
        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs 990:opacity-0 990:group-hover:opacity-100 990:group-focus-within:opacity-100 transition-opacity">
          <Link href={editHref} className={ACTION}>
            {inStudio ? 'Edit' : 'Edit wording in Page Content'}
          </Link>
          {inStudio && (
            <>
              <span className="text-neutral-300" aria-hidden="true">
                |
              </span>
              <a
                href={`/api/studio/preview?slug=${encodeURIComponent(page.slug)}`}
                target="_blank"
                rel="noopener"
                className={ACTION}
              >
                Preview<span className="sr-only"> (opens in new tab)</span>
              </a>
            </>
          )}
          <span className="text-neutral-300" aria-hidden="true">
            |
          </span>
          <a href={page.path} target="_blank" rel="noopener" className={ACTION}>
            View<span className="sr-only"> (opens in new tab)</span>
          </a>
        </div>
      </div>

      <span className="truncate font-mono text-xs leading-5 text-neutral-600">{page.path}</span>

      <div className="flex flex-col items-start gap-1">
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium rounded-full ring-1 px-2 py-0.5 ${status.className}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${status.dot}`} aria-hidden="true" />
          {status.label}
        </span>
        {page.changes && <span className="text-xs text-sky-800">Changes not published</span>}
      </div>

      <div className="flex flex-col text-neutral-600 tabular-nums leading-5">
        <span>{formatDate(page.editedAt, { fallback: '—' })}</span>
        {page.editedBy && <span className="truncate text-xs text-neutral-500">{page.editedBy}</span>}
      </div>
    </div>
  )
}
