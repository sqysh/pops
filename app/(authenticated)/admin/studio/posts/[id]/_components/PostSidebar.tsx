'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { ExternalLink } from 'lucide-react'
import { deletePost } from '@/lib/actions/news/deletePost'
import { ImageEditor } from '../../../[slug]/_components/fields/media'
import { Hint, INPUT, Label } from '../../../[slug]/_components/fields/ui'
import type { ChangePost, PostDraft } from '../PostEditorClient'

const PHOTO = { key: 'image', kind: 'image', label: 'Featured photo', optional: true } as const

const PRIMARY =
  'h-9 px-4 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2'
const SECONDARY =
  'h-9 px-4 text-xs font-semibold text-neutral-800 border border-neutral-300 bg-white hover:bg-neutral-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500'

interface Props {
  id: string | null
  post: PostDraft
  change: ChangePost
  save: (isPublished: boolean) => void
  pending: boolean
  message: { text: string; error?: boolean } | null
  canDelete: boolean
}

/** The editor's right column: publishing, the date, the featured photo, the outside link, and deleting. */
export function PostSidebar({ id, post, change, save, pending, message, canDelete }: Props) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, startDelete] = useTransition()
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const remove = () =>
    startDelete(async () => {
      if (!id) return
      const result = await deletePost(id)
      if (result.success === false) return setDeleteError(result.error ?? 'The post couldn’t be deleted.')
      router.push('/admin/studio/posts')
      router.refresh()
    })

  return (
    <aside
      aria-label="Publishing"
      className="grid content-start gap-5 border-t border-neutral-200 bg-neutral-50 p-5 990:border-l 990:border-t-0"
    >
      <section className="grid gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-700">Publish</h2>
        <p className="text-xs text-neutral-700">
          Status: <strong>{post.isPublished ? 'Published' : 'Draft'}</strong>
          {post.isPublished && id && (
            <a
              href={`/news/${id}`}
              target="_blank"
              rel="noopener"
              className="ml-2 inline-flex items-center gap-1 text-blaze-text hover:underline"
            >
              View <ExternalLink className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">(opens in new tab)</span>
            </a>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {post.isPublished ? (
            <>
              <button type="button" disabled={pending} onClick={() => save(true)} className={PRIMARY}>
                Update
              </button>
              <button type="button" disabled={pending} onClick={() => save(false)} className={SECONDARY}>
                Switch to draft
              </button>
            </>
          ) : (
            <>
              <button type="button" disabled={pending} onClick={() => save(true)} className={PRIMARY}>
                Publish
              </button>
              <button type="button" disabled={pending} onClick={() => save(false)} className={SECONDARY}>
                Save draft
              </button>
            </>
          )}
        </div>
        {message && (
          <p role="status" className={`text-xs ${message.error ? 'text-red-700' : 'text-emerald-800'}`}>
            {message.text}
          </p>
        )}
      </section>

      <div className="grid gap-1.5">
        <Label htmlFor="post-date">Date</Label>
        <input
          id="post-date"
          type="date"
          value={post.date}
          onChange={(e) => change({ date: e.target.value })}
          className={INPUT}
        />
        <Hint>The news shows newest first, by this date.</Hint>
      </div>

      <ImageEditor spec={PHOTO} id="post-photo" value={post.image} onChange={(image) => change({ image })} />

      <div className="grid gap-1.5">
        <Label htmlFor="post-link" optional>
          Outside link
        </Label>
        <input
          id="post-link"
          type="url"
          value={post.externalLink}
          onChange={(e) => change({ externalLink: e.target.value })}
          placeholder="https://"
          className={INPUT}
        />
        <Hint>For an article first published somewhere else: the post links to it.</Hint>
      </div>

      {canDelete && id && (
        <div className="grid gap-2 border-t border-neutral-200 pt-4">
          {confirming ? (
            <>
              <p className="text-xs text-red-800">Delete this post for good? This can’t be undone.</p>
              <div className="flex gap-2">
                <button type="button" disabled={deleting} onClick={remove} className={`${SECONDARY} text-red-700`}>
                  Yes, delete it
                </button>
                <button type="button" onClick={() => setConfirming(false)} className={SECONDARY}>
                  Keep it
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="justify-self-start text-xs font-medium text-red-700 hover:underline"
            >
              Delete post
            </button>
          )}
          {deleteError && <p className="text-xs text-red-700">{deleteError}</p>}
        </div>
      )}
    </aside>
  )
}
