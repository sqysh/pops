'use client'

import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { getStudioVersions, type StudioVersion } from '@/lib/actions/page/getStudioVersions'
import { formatDateTime } from '@/lib/utils/date.utils'

interface Props {
  slug: string
  live: boolean
  /** Changes with every publish, so the new version shows. */
  publishes: number
  /** The version showing on the page instead of the draft, if any. */
  previewing: string | null
  /** The version being fetched to show. */
  opening: string | null
  onPreview: (version: StudioVersion) => void
}

/** The page's saved versions, like Elementor's Revisions: click one to see it on the page, then restore it or go back. */
export function HistoryPanel({ slug, live, publishes, previewing, opening, onPreview }: Props) {
  const [versions, setVersions] = useState<StudioVersion[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    getStudioVersions(slug)
      .catch(() => null)
      .then((result) => {
        if (!current) return
        if (result?.success) {
          setVersions(result.versions)
          setError(null)
        } else setError(result?.error ?? 'The history couldn’t be loaded. Check your connection and try again.')
      })
    return () => {
      current = false
    }
  }, [slug, publishes])

  // the newest publish is what visitors see, while the page is live
  const liveId = live ? versions?.find((v) => v.note === 'Published')?.id : null

  return (
    <div className="grid gap-3 p-4">
      <p className="leading-relaxed text-neutral-600">
        A version is kept each time the page is published. Click one to see it on the page, then restore it if you want it back.
      </p>
      {error && <p className="text-red-700">{error}</p>}
      {!versions && !error && <p className="text-neutral-500">Loading…</p>}
      {versions && (
        <ol className="grid gap-1">
          {versions.map((v) => {
            const showing = previewing === v.id
            // the migration script signs its versions with its own name
            const migrated = v.by === 'studio-migrate'
            return (
              <li key={v.id}>
                <button
                  type="button"
                  aria-current={showing || undefined}
                  onClick={() => onPreview(v)}
                  className={`grid w-full gap-0.5 rounded border px-3 py-2 text-left ${showing ? 'border-sky-500 bg-sky-50' : 'border-neutral-200 hover:border-neutral-400'}`}
                >
                  <span className="flex items-center gap-2 font-medium text-neutral-900">
                    {migrated ? 'Moved from Page Content' : v.note || 'Saved'}
                    {v.id === liveId && <span className="rounded-full bg-emerald-100 px-2 text-[11px] font-semibold text-emerald-800">Live</span>}
                    {opening === v.id && <Loader2 className="ml-auto h-3.5 w-3.5 animate-spin text-neutral-500" aria-label="Opening" />}
                  </span>
                  <span className="text-xs text-neutral-600">
                    {formatDateTime(v.at)}
                    {v.by && !migrated ? ` · ${v.by}` : ''}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
