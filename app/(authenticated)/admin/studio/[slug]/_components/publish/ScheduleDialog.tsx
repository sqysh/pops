'use client'

import { useState } from 'react'
import type { StudioSchedule } from '@/lib/actions/page/scheduleStudioPage'
import { fromLocalInput, toLocalInput } from '@/lib/studio/schedule-text'
import { ConfirmDialog } from '../ConfirmDialog'

const INPUT = 'h-10 w-full rounded border border-neutral-300 bg-white px-2.5 text-sm text-neutral-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30'

/**
 * Sets when the page goes live, and (for pages that can) when it goes offline,
 * in Eastern time. Leaving a time empty clears it.
 */
export function ScheduleDialog({
  schedule,
  live,
  canTakeOffline,
  saving,
  onSave,
  onCancel
}: {
  schedule: StudioSchedule
  live: boolean
  canTakeOffline: boolean
  saving: boolean
  onSave: (change: { publishAt: string | null; offlineAt?: string | null }) => void
  onCancel: () => void
}) {
  const [publishAt, setPublishAt] = useState(toLocalInput(schedule.publishAt))
  const [offlineAt, setOfflineAt] = useState(toLocalInput(schedule.offlineAt))

  return (
    <ConfirmDialog
      title="Schedule"
      tone="publish"
      confirmLabel={saving ? 'Saving…' : 'Save schedule'}
      onConfirm={() => onSave({ publishAt: fromLocalInput(publishAt), ...(canTakeOffline && { offlineAt: fromLocalInput(offlineAt) }) })}
      onCancel={onCancel}
    >
      <label className="grid gap-1 font-medium text-neutral-800">
        {live ? 'Put my changes live at' : 'Go live at'}
        <input type="datetime-local" value={publishAt} onChange={(e) => setPublishAt(e.target.value)} className={INPUT} />
        <span className="text-xs font-normal text-neutral-500">
          The page as it is then goes live, including changes you make before that time. Leave it empty for no scheduled publish.
        </span>
      </label>
      {canTakeOffline && (
        <label className="grid gap-1 font-medium text-neutral-800">
          Take offline at
          <input type="datetime-local" value={offlineAt} onChange={(e) => setOfflineAt(e.target.value)} className={INPUT} />
          <span className="text-xs font-normal text-neutral-500">For example, once the concert is over. Leave it empty to keep it up.</span>
        </label>
      )}
      <p className="text-xs text-neutral-500">Times are Eastern, the orchestra’s time.</p>
    </ConfirmDialog>
  )
}
