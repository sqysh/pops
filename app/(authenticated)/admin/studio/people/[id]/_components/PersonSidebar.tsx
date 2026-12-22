'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { ExternalLink } from 'lucide-react'
import { deletePerson } from '@/lib/actions/team/deletePerson'
import { ImageEditor, VideoEditor } from '../../../[slug]/_components/fields/media'
import { Hint, INPUT, Label } from '../../../[slug]/_components/fields/ui'
import { GROUPS, groupOf, type Group } from '../../groups'
import type { ChangePerson, PersonDraft } from '../PersonEditorClient'

const PHOTO = { key: 'image', kind: 'image', label: 'Photo', optional: true } as const
const VIDEO = { key: 'video', kind: 'video', label: 'Video in place of the photo (a short looping clip)', optional: true } as const

const PRIMARY =
  'h-9 px-4 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2'
const SECONDARY =
  'h-9 px-4 text-xs font-semibold text-neutral-800 border border-neutral-300 bg-white hover:bg-neutral-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500'

interface Props {
  id: string | null
  person: PersonDraft
  change: ChangePerson
  save: () => void
  pending: boolean
  message: { text: string; error?: boolean } | null
  canDelete: boolean
  locked: boolean
}

/** The editor's right column: whether they show, their group, their photo or video, and deleting. */
export function PersonSidebar({ id, person, change, save, pending, message, canDelete, locked }: Props) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, startDelete] = useTransition()
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const group = groupOf(person.role)

  const remove = () =>
    startDelete(async () => {
      if (!id) return
      const result = await deletePerson(id)
      if (result.success === false) return setDeleteError(result.error ?? 'This person couldn’t be deleted.')
      router.push(`/admin/studio/people?group=${person.role}`)
      router.refresh()
    })

  return (
    <aside
      aria-label="Showing on the website"
      className="grid content-start gap-5 border-t border-neutral-200 bg-neutral-50 p-5 990:border-l 990:border-t-0"
    >
      <fieldset disabled={locked} className="grid content-start gap-5">
        <section className="grid gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-700">Show</h2>
          <label className="flex items-center gap-2 text-xs text-neutral-800">
            <input
              type="checkbox"
              checked={person.isPublished}
              onChange={(e) => change({ isPublished: e.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
            Show on the {group.label} page
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={pending} onClick={save} className={PRIMARY}>
              Save
            </button>
            {id && person.isPublished && (
              <a
                href={`/${group.folder}/${id}`}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1 text-xs text-blaze-text hover:underline"
              >
                View <ExternalLink className="h-3 w-3" aria-hidden="true" />
                <span className="sr-only">(opens in new tab)</span>
              </a>
            )}
          </div>
          {message && (
            <p role="status" className={`text-xs ${message.error ? 'text-red-700' : 'text-emerald-800'}`}>
              {message.text}
            </p>
          )}
        </section>

        <div className="grid gap-1.5">
          <Label htmlFor="person-group">Group</Label>
          <select
            id="person-group"
            value={person.role}
            onChange={(e) => change({ role: e.target.value as Group })}
            className={INPUT}
          >
            {GROUPS.map((g) => (
              <option key={g.key} value={g.key}>
                {g.one}
              </option>
            ))}
          </select>
          <Hint>Moving someone to another group puts them at the end of it.</Hint>
        </div>

        <ImageEditor spec={PHOTO} id="person-photo" value={person.image} onChange={(image) => change({ image })} />
        <VideoEditor spec={VIDEO} id="person-video" value={person.video} onChange={(video) => change({ video })} />
      </fieldset>

      {canDelete && id && (
        <div className="grid gap-2 border-t border-neutral-200 pt-4">
          {confirming ? (
            <>
              <p className="text-xs text-red-800">
                Delete {`${person.firstName} ${person.lastName}`.trim()} for good? This can’t be undone. To take them off the
                website for now, untick Show instead.
              </p>
              <div className="flex gap-2">
                <button type="button" disabled={deleting} onClick={remove} className={`${SECONDARY} text-red-700`}>
                  Yes, delete
                </button>
                <button type="button" onClick={() => setConfirming(false)} className={SECONDARY}>
                  Keep
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="justify-self-start text-xs font-medium text-red-700 hover:underline"
            >
              Delete person
            </button>
          )}
          {deleteError && <p className="text-xs text-red-700">{deleteError}</p>}
        </div>
      )}
    </aside>
  )
}
