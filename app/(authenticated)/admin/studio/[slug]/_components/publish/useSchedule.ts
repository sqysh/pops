'use client'

import { useState } from 'react'
import { scheduleStudioPage, type StudioSchedule } from '@/lib/actions/page/scheduleStudioPage'
import { scheduleWhen } from '@/lib/studio/schedule-text'
import type { ToastMessage } from '../Notices'

/** When the page goes live and offline by itself, why a scheduled change didn't happen, and changing either. */
export function useSchedule({ slug, initial, note: initialNote, notify }: { slug: string; initial: StudioSchedule; note: string | null; notify: (toast: ToastMessage) => void }) {
  const [schedule, setSchedule] = useState(initial)
  const [note, setNote] = useState(initialNote)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const save = async (change: { publishAt?: string | null; offlineAt?: string | null }) => {
    setSaving(true)
    const result = await scheduleStudioPage(slug, change).catch(() => null)
    setSaving(false)
    if (!result?.success) {
      notify({ message: (result?.success === false && result.error) || 'The schedule couldn’t be saved. Check your connection and try again.' })
      return false
    }
    setSchedule(result.schedule)
    setNote(null)
    setEditing(false)
    const { publishAt, offlineAt } = result.schedule
    notify({
      message:
        publishAt || offlineAt
          ? [publishAt && `Goes live ${scheduleWhen(publishAt)}.`, offlineAt && `Goes offline ${scheduleWhen(offlineAt)}.`].filter(Boolean).join(' ')
          : 'Schedule removed.'
    })
    return true
  }

  return {
    schedule,
    note,
    editing,
    saving,
    open: () => setEditing(true),
    close: () => setEditing(false),
    save,
    // a publish or take-down by hand clears that part of the schedule, as the server does
    published: () => setSchedule((s) => ({ ...s, publishAt: null })),
    takenOffline: () => setSchedule((s) => ({ ...s, offlineAt: null }))
  }
}
