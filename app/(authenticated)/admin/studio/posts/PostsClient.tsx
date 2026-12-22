'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTableFilter } from '@/lib/hooks/useTableFilter'
import { TableEmptyState, TableFilterPills, TableSearch, TableShell } from '@/app/(authenticated)/admin/_components/table'
import { StudioTabs } from '../_components/StudioTabs'
import { SqyshTour } from '@/components/studio/tour/SqyshTour'
import { POSTS_TOUR } from '@/components/studio/tour/steps'
import { PostListRow, POST_COL } from './_components/PostListRow'

export interface PostRow {
  id: string
  title: string
  status: 'published' | 'draft'
  /** The date the post shows, which orders the news. */
  date: string
  editedAt: string
}

const COLUMNS = [
  { key: 'title', label: 'Title' },
  { key: 'status', label: 'Status' },
  { key: 'date', label: 'Date' },
  { key: 'editedAt', label: 'Last edited' }
]

const NOTE = 'The news articles on the website, newest first. A draft stays hidden from visitors until you publish it.'

/** Studio's Posts screen: every news article, published or draft. */
export function PostsClient({ posts, studio }: { posts: PostRow[]; studio: boolean }) {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState('ALL')

  const { filtered, search, setSearch, sortKey, sortDir, toggleSort, clearFilters, isFiltered } = useTableFilter({
    data: posts,
    searchKeys: ['title'],
    defaultSortKey: 'date',
    sortConfigs: {
      title: { getValue: (p) => p.title.toLowerCase() },
      status: { getValue: (p) => (p.status === 'published' ? 0 : 1) },
      date: { getValue: (p) => -new Date(p.date).getTime() },
      editedAt: { getValue: (p) => -new Date(p.editedAt).getTime() }
    }
  })

  const count = (status: PostRow['status']) => posts.filter((p) => p.status === status).length
  const shown = filtered.filter((p) => statusFilter === 'ALL' || p.status === statusFilter)

  return (
    <div className="flex h-full flex-col gap-3">
      <SqyshTour tour="posts" steps={POSTS_TOUR} />
      {studio && <StudioTabs active="posts" />}
      <div className="min-h-0 flex-1">
        <TableShell
          label="STUDIO · POSTS"
          count={posts.length}
          pills={[
            { label: 'Published', value: count('published') },
            { label: 'Drafts', value: count('draft') }
          ]}
          action={{ label: '+ Add New Post', onClick: () => router.push('/admin/studio/posts/new') }}
          note={NOTE}
          toolbar={
            <>
              <TableSearch value={search} onChange={setSearch} placeholder="Search posts..." />
              <div className="ml-auto">
                <TableFilterPills
                  options={[
                    { label: `All (${posts.length})`, value: 'ALL' },
                    { label: `Published (${count('published')})`, value: 'published' },
                    { label: `Drafts (${count('draft')})`, value: 'draft' }
                  ]}
                  active={statusFilter}
                  onChange={setStatusFilter}
                />
              </div>
            </>
          }
          columns={COLUMNS}
          colClass={POST_COL}
          sortKey={sortKey}
          sortDir={sortDir}
          toggleSort={toggleSort}
          filteredCount={shown.length}
          totalCount={posts.length}
          empty={
            <TableEmptyState
              noun="posts"
              isFiltered={isFiltered || statusFilter !== 'ALL'}
              onClear={() => {
                clearFilters()
                setStatusFilter('ALL')
              }}
            />
          }
        >
          {shown.map((post) => (
            <PostListRow key={post.id} post={post} />
          ))}
        </TableShell>
      </div>
    </div>
  )
}
