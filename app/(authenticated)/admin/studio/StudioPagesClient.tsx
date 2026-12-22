'use client'

import { useMemo, useState } from 'react'
import { useTableFilter } from '@/lib/hooks/useTableFilter'
import { TableEmptyState, TableFilterPills, TableSearch, TableShell } from '@/app/(authenticated)/admin/_components/table'
import type { ThemeKey } from '@/lib/studio/registry'
import { NewPageDrawer } from './_components/NewPageDrawer'
import { StudioTabs } from './_components/StudioTabs'
import { PageRow, PAGE_COL } from './_components/PageRow'
import { SqyshTour } from '@/components/studio/tour/SqyshTour'
import { pagesNews, PAGES_TOUR } from '@/components/studio/tour/steps'

export interface StudioPageRow {
  slug: string
  title: string
  path: string
  /** published: visitors see the Studio version. draft: Studio version not live yet. old: not moved into Studio. trash: in the Trash. */
  status: 'published' | 'draft' | 'old' | 'trash'
  /** Published, with saved changes that aren't live yet. */
  changes: boolean
  /** One of the site's own pages, which can't be trashed; the rest were made in Studio. */
  builtIn: boolean
  editedAt: string | null
  editedBy: string | null
  /** When it goes live, and offline, by itself (set with Schedule in the editor). */
  publishAt: string | null
  offlineAt: string | null
}

/** A Studio page a new page can start as a copy of. */
export interface CopySource {
  slug: string
  title: string
  path: string
  theme: ThemeKey
}

const COLUMNS = [
  { key: 'title', label: 'Title' },
  { key: 'path', label: 'Address' },
  { key: 'status', label: 'Status' },
  { key: 'editedAt', label: 'Last edited' }
]

const STATUS_ORDER = { published: 0, draft: 1, old: 2, trash: 3 }

const NOTE =
  'Every page of the website is edited here. Changes stay in a draft, which only you can see, until you publish the page.'

interface Props {
  pages: StudioPageRow[]
  copySources: CopySource[]
  taken: string[]
  trashed: string[]
  siteHost: string
  /** The signed-in person's first name, for Sqysh's greeting; null when the account has none */
  firstName: string | null
}

/** Studio's Pages screen: every page on the site, like WordPress's Pages list. */
export function StudioPagesClient({ pages, copySources, taken, trashed: trashedNames, siteHost, firstName }: Props) {
  // made once, so the tour doesn't restart on every render
  const news = useMemo(() => pagesNews(firstName), [firstName])
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [creating, setCreating] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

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
  const trashed = count('trash')
  // like WordPress, All leaves out the Trash, which has its own tab
  // an emptied Trash has no tab, so the list goes back to every page (the rows as well as the tabs)
  const filter = trashed === 0 && statusFilter === 'trash' ? 'ALL' : statusFilter
  const shown = filtered.filter((p) => (filter === 'ALL' ? p.status !== 'trash' : p.status === filter))

  return (
    <>
      <SqyshTour tour="pages" steps={PAGES_TOUR} news={news} />
      <NewPageDrawer
        open={creating}
        onClose={() => setCreating(false)}
        copySources={copySources}
        taken={taken}
        trashed={trashedNames}
        siteHost={siteHost}
      />

      <div className="flex h-full flex-col gap-3">
        <StudioTabs active="pages" />
        <div className="min-h-0 flex-1">
          <TableShell
            label="STUDIO · PAGES"
            count={pages.length - trashed}
            pills={[
              { label: 'Published', value: count('published') },
              { label: 'Drafts', value: count('draft') }
            ]}
            action={{ label: '+ Add New Page', onClick: () => setCreating(true) }}
            note={notice ?? NOTE}
            toolbar={
              <>
                <TableSearch value={search} onChange={setSearch} placeholder="Search pages..." />
                <div className="ml-auto">
                  <TableFilterPills
                    options={[
                      { label: `All (${pages.length - trashed})`, value: 'ALL' },
                      { label: `Published (${count('published')})`, value: 'published' },
                      { label: `Drafts (${count('draft')})`, value: 'draft' },
                      ...(count('old') > 0 ? [{ label: `Not in Studio yet (${count('old')})`, value: 'old' }] : []),
                      ...(trashed > 0 ? [{ label: `Trash (${trashed})`, value: 'trash' }] : [])
                    ]}
                    active={filter}
                    onChange={(value) => {
                      setStatusFilter(value)
                      setNotice(null)
                    }}
                  />
                </div>
              </>
            }
            columns={COLUMNS}
            colClass={PAGE_COL}
            sortKey={sortKey}
            sortDir={sortDir}
            toggleSort={toggleSort}
            filteredCount={shown.length}
            totalCount={pages.length - trashed}
            empty={
              <TableEmptyState
                noun="pages"
                isFiltered={isFiltered || filter !== 'ALL'}
                onClear={() => {
                  clearFilters()
                  setStatusFilter('ALL')
                }}
              />
            }
          >
            {shown.map((page) => (
              <PageRow key={page.slug} page={page} onNotice={setNotice} />
            ))}
          </TableShell>
        </div>
      </div>
    </>
  )
}
