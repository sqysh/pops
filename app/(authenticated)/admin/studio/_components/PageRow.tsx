'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type ReactNode } from 'react'
import { deleteStudioPage, restoreStudioPage, trashStudioPage, type StudioTrashResult } from '@/lib/actions/page/trashStudioPage'
import { formatDate } from '@/lib/utils/date.utils'
import { scheduleWhen } from '@/lib/studio/schedule-text'
import { StatusBadge } from '@/app/(authenticated)/admin/_components/StatusBadge'
import type { StudioPageRow } from '../StudioPagesClient'

export const PAGE_COL = 'grid-cols-[minmax(14rem,2fr)_minmax(8rem,1fr)_9rem_10rem]'

const STATUS = {
  published: { label: 'Published', tone: 'emerald' },
  draft: { label: 'Draft', tone: 'sky' },
  old: { label: 'Not in Studio yet', tone: 'neutral' },
  trash: { label: 'In the Trash', tone: 'red' }
} as const

const ACTION =
  'font-medium text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm disabled:opacity-50'
const DANGER = ACTION.replace('text-blaze-text', 'text-red-700')

const Sep = () => (
  <span className="text-neutral-300" aria-hidden="true">
    |
  </span>
)

/** One page in the list, with WordPress-style links under its title. */
export function PageRow({ page, onNotice }: { page: StudioPageRow; onNotice: (message: string) => void }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const inStudio = page.status !== 'old'
  const trashed = page.status === 'trash'
  const editHref = `/admin/studio/${page.slug}`
  const status = STATUS[page.status]

  const run = (action: (slug: string) => Promise<StudioTrashResult>, done: string) =>
    startTransition(async () => {
      const result = await action(page.slug)
      onNotice(result.success === false ? result.error : done)
      setConfirmDelete(false)
      router.refresh()
    })

  let actions: ReactNode
  if (trashed) {
    actions = (
      <>
        <button type="button" disabled={pending} className={ACTION} onClick={() => run(restoreStudioPage, `“${page.title}” is back, as a draft.`)}>
          Restore
        </button>
        <Sep />
        {confirmDelete ? (
          <>
            <span className="text-red-800">Delete for good? This can’t be undone.</span>
            <button type="button" disabled={pending} className={DANGER} onClick={() => run(deleteStudioPage, `“${page.title}” was deleted for good.`)}>
              Yes, delete it
            </button>
            <button type="button" className={ACTION} onClick={() => setConfirmDelete(false)}>
              Keep it
            </button>
          </>
        ) : (
          <button type="button" className={DANGER} onClick={() => setConfirmDelete(true)}>
            Delete permanently
          </button>
        )}
      </>
    )
  } else {
    actions = (
      <>
        <Link href={editHref} className={ACTION}>
          Edit
        </Link>
        {inStudio && (
          <>
            <Sep />
            <a href={`/api/studio/preview?slug=${encodeURIComponent(page.slug)}`} target="_blank" rel="noopener" className={ACTION}>
              Preview<span className="sr-only"> (opens in new tab)</span>
            </a>
          </>
        )}
        {/* a page made in Studio has nothing to view until it is published */}
        {(page.builtIn || page.status === 'published') && (
          <>
            <Sep />
            <a href={page.path} target="_blank" rel="noopener" className={ACTION}>
              View<span className="sr-only"> (opens in new tab)</span>
            </a>
          </>
        )}
        {!page.builtIn && (
          <>
            <Sep />
            <button
              type="button"
              disabled={pending}
              className={DANGER}
              onClick={() => run(trashStudioPage, `“${page.title}” was moved to the Trash. It’s offline; restore it from the Trash tab.`)}
            >
              Trash
            </button>
          </>
        )}
      </>
    )
  }

  return (
    <div className={`group grid ${PAGE_COL} items-start gap-3 px-4 py-2.5 border-b border-neutral-200 last:border-0 hover:bg-neutral-50`}>
      <div className="min-w-0">
        {trashed ? (
          <span className="font-semibold text-neutral-500">{page.title}</span>
        ) : (
          <Link
            href={editHref}
            className="font-semibold text-neutral-900 hover:text-blaze-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
          >
            {page.title}
          </Link>
        )}

        {/* shown on hover or keyboard focus on wide screens, always on narrow ones, and while confirming */}
        <div
          className={`mt-1 flex flex-wrap items-center gap-x-2 text-xs transition-opacity ${
            confirmDelete || pending ? '' : '990:opacity-0 990:group-hover:opacity-100 990:group-focus-within:opacity-100'
          }`}
        >
          {actions}
        </div>
      </div>

      <span className="truncate font-mono text-xs leading-5 text-neutral-600">{page.path}</span>

      <div className="flex flex-col items-start gap-1">
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        {page.changes && <span className="text-xs text-sky-800">Changes not published</span>}
        {page.publishAt && (
          <span className="text-xs text-violet-800">
            {page.status === 'published' ? 'Changes go live' : 'Goes live'} {scheduleWhen(page.publishAt)}
          </span>
        )}
        {page.offlineAt && <span className="text-xs text-violet-800">Goes offline {scheduleWhen(page.offlineAt)}</span>}
      </div>

      <div className="flex flex-col text-neutral-600 tabular-nums leading-5">
        <span>{formatDate(page.editedAt, { fallback: '—' })}</span>
        {page.editedBy && <span className="truncate text-xs text-neutral-500">{page.editedBy}</span>}
      </div>
    </div>
  )
}
