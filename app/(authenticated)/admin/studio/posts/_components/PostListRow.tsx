'use client'

import Link from 'next/link'
import { formatDate } from '@/lib/utils/date.utils'
import { StatusBadge } from '@/app/(authenticated)/admin/_components/StatusBadge'
import type { PostRow } from '../PostsClient'

export const POST_COL = 'grid-cols-[minmax(14rem,3fr)_8rem_8rem_8rem]'

const ACTION =
  'font-medium text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm'

/** One post in the list, with WordPress-style links under its title. */
export function PostListRow({ post }: { post: PostRow }) {
  const editHref = `/admin/studio/posts/${post.id}`
  const live = post.status === 'published'

  return (
    <div
      className={`group grid ${POST_COL} items-start gap-3 px-4 py-2.5 border-b border-neutral-200 last:border-0 hover:bg-neutral-50`}
    >
      <div className="min-w-0">
        <Link
          href={editHref}
          className="font-semibold text-neutral-900 hover:text-blaze-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
        >
          {post.title}
        </Link>
        {/* shown on hover or keyboard focus on wide screens, always on narrow ones */}
        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs transition-opacity 990:opacity-0 990:group-hover:opacity-100 990:group-focus-within:opacity-100">
          <Link href={editHref} className={ACTION}>
            Edit
          </Link>
          {live && (
            <>
              <span className="text-neutral-300" aria-hidden="true">
                |
              </span>
              <a href={`/news/${post.id}`} target="_blank" rel="noopener" className={ACTION}>
                View<span className="sr-only"> (opens in new tab)</span>
              </a>
            </>
          )}
        </div>
      </div>
      <div>
        <StatusBadge tone={live ? 'emerald' : 'sky'}>{live ? 'Published' : 'Draft'}</StatusBadge>
      </div>
      <span className="text-neutral-700 tabular-nums">{formatDate(post.date)}</span>
      <span className="text-neutral-600 tabular-nums">{formatDate(post.editedAt)}</span>
    </div>
  )
}
