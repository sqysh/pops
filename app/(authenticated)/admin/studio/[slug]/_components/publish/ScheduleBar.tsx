'use client'

import { AlertTriangle, CalendarClock } from 'lucide-react'
import type { StudioSchedule } from '@/lib/actions/page/scheduleStudioPage'
import { scheduleWhen } from '@/lib/studio/schedule-text'

/** Under the top bar while the page has a scheduled change, or one that didn't happen: what's planned, with Change and Remove. */
export function ScheduleBar({
  schedule,
  note,
  live,
  onChange,
  onRemove
}: {
  schedule: StudioSchedule
  note: string | null
  live: boolean
  onChange: () => void
  onRemove: () => void
}) {
  const { publishAt, offlineAt } = schedule
  if (!publishAt && !offlineAt && !note) return null
  const BUTTON = 'h-8 shrink-0 rounded px-3 text-xs font-semibold'

  return (
    <div role="status" className={`flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-2 ${note ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-violet-200 bg-violet-50 text-violet-950'}`}>
      {note ? <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" /> : <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />}
      <span className="min-w-0 flex-1">
        {note && <>{note} </>}
        {publishAt && <>{live ? 'Your changes go live' : 'Goes live'} <strong>{scheduleWhen(publishAt)}</strong>. </>}
        {offlineAt && <>Goes offline <strong>{scheduleWhen(offlineAt)}</strong>.</>}
      </span>
      <button type="button" onClick={onChange} className={`${BUTTON} hover:bg-black/5`}>
        {publishAt || offlineAt ? 'Change' : 'Schedule again'}
      </button>
      {(publishAt || offlineAt) && (
        <button type="button" onClick={onRemove} className={`${BUTTON} hover:bg-black/5`}>
          Remove
        </button>
      )}
    </div>
  )
}
