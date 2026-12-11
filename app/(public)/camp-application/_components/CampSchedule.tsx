import { Check } from 'lucide-react'
import type { pageCopy } from '@/app/lib/page-content/copy'

type Copy = ReturnType<typeof pageCopy>

export interface ScheduleDay {
  day: string
  date: string
  time: string
  items: string[]
}

/** The camp's days and times, beside the form (above it on phones). */
export function CampSchedule({ schedule, t }: { schedule: ScheduleDay[]; t: Copy['t'] }) {
  return (
    <section aria-label={t('camp_schedule_aside_label')} className="990:col-span-3 bg-black 990:sticky 990:top-6 self-start">
      <div className="border-b border-white/10 px-4 py-2 flex items-center gap-2">
        <div className="w-3 h-px bg-blaze shrink-0" aria-hidden="true" />
        <p className="font-changa text-sm uppercase tracking-[0.25em] text-blaze-text">{t('camp_schedule_heading')}</p>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {schedule.map((day) => (
          <div key={day.day}>
            <p className="font-changa text-white text-[13px] leading-none mb-0.5">{day.date}</p>
            <p className="font-mono text-sm text-blaze-text uppercase tracking-[0.15em] mb-1.5">{day.time}</p>
            <ul className="flex flex-col gap-1" aria-label={t('camp_schedule_day_label', { date: day.date })}>
              {day.items.map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-blaze shrink-0" aria-hidden="true" />
                  <span className="font-lato text-[11px] text-white/70 leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="pt-2 border-t border-white/10 flex items-start gap-1.5">
          <Check className="w-3 h-3 text-blaze-text mt-0.5 shrink-0" aria-hidden="true" />
          <p className="font-lato text-[11px] text-white/60 leading-snug">{t('camp_schedule_requirement')}</p>
        </div>
      </div>
    </section>
  )
}
