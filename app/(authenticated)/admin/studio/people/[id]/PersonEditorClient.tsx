'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { ArrowLeft } from 'lucide-react'
import { savePerson } from '@/lib/actions/team/savePerson'
import type { RichText } from '@/lib/studio/rich-text'
import { RichTextField } from '../../[slug]/_components/fields/RichTextField'
import { Counter, Hint, INPUT, Label } from '../../[slug]/_components/fields/ui'
import type { Group } from '../groups'
import { PersonSidebar } from './_components/PersonSidebar'

export interface PersonDraft {
  firstName: string
  lastName: string
  position: string
  role: Group
  bio: RichText
  image: { src: string; alt: string }
  video: { src: string; poster: string }
  isPublished: boolean
}

export type ChangePerson = (patch: Partial<PersonDraft>) => void

const SAVED = { shown: 'Saved. It’s on the website.', hidden: 'Saved, hidden from the website.' }

/** One person on the Musicians, Staff or Board Members page: their words on the left, how they show on the right. */
export function PersonEditorClient({
  id,
  initial,
  canDelete,
  locked
}: {
  id: string | null
  initial: PersonDraft
  canDelete: boolean
  locked: boolean
}) {
  const router = useRouter()
  const justSaved = useSearchParams().get('saved') as keyof typeof SAVED | null
  const [person, setPerson] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(
    justSaved && SAVED[justSaved] ? { text: SAVED[justSaved] } : null
  )
  const [pending, startTransition] = useTransition()
  const dirty = JSON.stringify(person) !== JSON.stringify(saved)

  const change: ChangePerson = (patch) => {
    setPerson((p) => ({ ...p, ...patch }))
    setMessage(null)
  }

  // the browser warns before unsaved changes are lost
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const save = () =>
    startTransition(async () => {
      const result = await savePerson(id, person)
      if (result.success === false) return setMessage({ text: result.error, error: true })
      setSaved(person)
      setMessage({ text: person.isPublished ? SAVED.shown : SAVED.hidden })
      // a new person moves to their own address, where the editor opens afresh, so the message goes along
      if (!id) router.replace(`/admin/studio/people/${result.id}?saved=${person.isPublished ? 'shown' : 'hidden'}`)
      router.refresh()
    })

  const name = `${person.firstName} ${person.lastName}`.trim()

  return (
    <div className="flex h-full min-h-0 flex-col border border-neutral-300 bg-white text-sm">
      <div className="flex shrink-0 items-center gap-3 border-b border-neutral-300 px-4 py-3">
        <Link
          href={`/admin/studio/people?group=${initial.role}`}
          className="flex items-center gap-1.5 text-xs font-medium text-blaze-text hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All people
        </Link>
        <h1 className="text-base font-semibold text-neutral-900">{id ? name || 'Edit person' : 'New person'}</h1>
        {dirty && <span className="text-xs text-amber-700">Unsaved changes</span>}
      </div>
      {locked && (
        <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
          Only a super user can change this person. You can look, but saving is turned off.
        </p>
      )}

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto 990:grid-cols-[minmax(0,1fr)_20rem]">
        <fieldset disabled={locked} className="grid content-start gap-5 p-6">
          <div className="grid grid-cols-1 gap-4 760:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="person-first" extra={<Counter value={person.firstName} max={60} />}>
                First name
              </Label>
              <input
                id="person-first"
                value={person.firstName}
                maxLength={60}
                onChange={(e) => change({ firstName: e.target.value })}
                className={INPUT}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="person-last" extra={<Counter value={person.lastName} max={60} />}>
                Last name
              </Label>
              <input
                id="person-last"
                value={person.lastName}
                maxLength={60}
                onChange={(e) => change({ lastName: e.target.value })}
                className={INPUT}
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="person-position" extra={<Counter value={person.position} max={120} />}>
              Position
            </Label>
            <input
              id="person-position"
              value={person.position}
              maxLength={120}
              onChange={(e) => change({ position: e.target.value })}
              placeholder="Principal Trumpet"
              className={INPUT}
            />
            <Hint>Shown under their name on the cards and their page.</Hint>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="person-bio">Bio</Label>
            <RichTextField
              id="person-bio"
              label="Bio"
              value={person.bio}
              onChange={(bio) => change({ bio })}
              placeholder="A few words about them…"
              long
            />
            <Hint>Paragraphs, subheadings, bulleted lists, bold, italic and links.</Hint>
          </div>
        </fieldset>

        <PersonSidebar
          id={id}
          person={person}
          change={change}
          save={save}
          pending={pending}
          message={message}
          canDelete={canDelete && !locked}
          locked={locked}
        />
      </div>
    </div>
  )
}
