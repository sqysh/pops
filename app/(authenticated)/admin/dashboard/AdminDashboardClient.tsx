'use client'

import { useMemo, useSyncExternalStore } from 'react'
import { AlertTriangle, ClipboardList, MessageSquare } from 'lucide-react'
import { CueBoxEvent, CueBoxEventInstance } from '@/types/cuebox.types'
import { buildConcertViews, nextBookable, readClientNow, readServerNow, subscribeToNothing } from './_lib/concert-health'
import { AudiencePanel } from './_components/AudiencePanel'
import { ContentPanel } from './_components/ContentPanel'
import { MailingListPanel } from './_components/MailingListPanel'
import { MonthlyGivingPanel } from './_components/MonthlyGivingPanel'
import type { MonthlyGiving } from '@/lib/actions/giving/getMonthlyGiving'
import { SqyshTour } from '@/components/studio/tour/SqyshTour'
import { givingTour } from '@/components/studio/tour/steps'
import { NextPerformancePanel } from './_components/NextPerformancePanel'
import { SeasonPanel } from './_components/SeasonPanel'
import { TodoPanel } from './_components/TodoPanel'

interface Props {
  concerts: CueBoxEvent[]
  instances: CueBoxEventInstance[]
  pendingInquiriesCount: number
  newApplicationsCount: number
  campApplicationsCount: number
  mailchimpCount: number
  giving: MonthlyGiving
  /** For Sqysh's greeting. */
  firstName: string | null
  newsCount: number
  newsLiveCount: number
}

export function AdminDashboardClient({
  concerts,
  instances,
  pendingInquiriesCount,
  newApplicationsCount,
  campApplicationsCount,
  mailchimpCount,
  giving,
  firstName,
  newsCount,
  newsLiveCount
}: Props) {
  const now = useSyncExternalStore(subscribeToNothing, readClientNow, readServerNow)

  const views = buildConcertViews(concerts, instances, now)
  const next = nextBookable(views)
  const upcomingCount = views.reduce((total, view) => total + view.upcoming.length, 0)
  const liveConcerts = views.filter((view) => view.concert.isVisibleOnline).length

  const concertProblems = views.flatMap((view) => view.problems.map((text) => ({ name: view.concert.name, text })))

  const todo = [
    {
      show: pendingInquiriesCount > 0,
      Icon: MessageSquare,
      href: '/admin/questions',
      text: `${pendingInquiriesCount} ${pendingInquiriesCount === 1 ? 'inquiry has' : 'inquiries have'} not been answered`
    },
    {
      show: newApplicationsCount > 0,
      Icon: ClipboardList,
      href: '/admin/camp-applications',
      text: `${newApplicationsCount} new camp ${newApplicationsCount === 1 ? 'application' : 'applications'} to review`
    },
    ...concertProblems.map(({ name, text }) => ({
      show: true,
      Icon: AlertTriangle,
      href: '/admin/concerts',
      text: `${name} — ${text.charAt(0).toLowerCase()}${text.slice(1)}`
    }))
  ].filter((item) => item.show)

  const daysAway = next && now !== null ? Math.ceil((new Date(next.inst.startsAt).getTime() - now) / 86_400_000) : null

  // made once, so the tour doesn't restart on every render
  const givingSteps = useMemo(() => givingTour(firstName), [firstName])

  return (
    <div className="flex flex-col gap-2">
      <SqyshTour tour="giving" steps={givingSteps} />
      <TodoPanel todo={todo} />

      <div className="grid grid-cols-1 990:grid-cols-2 gap-2">
        <NextPerformancePanel next={next} daysAway={daysAway} />

        <SeasonPanel liveConcerts={liveConcerts} concertCount={views.length} upcomingCount={upcomingCount} />
      </div>

      <MonthlyGivingPanel giving={giving} mailchimpCount={mailchimpCount} />

      <MailingListPanel mailchimpCount={mailchimpCount} />

      <AudiencePanel campApplicationsCount={campApplicationsCount} newsLiveCount={newsLiveCount} />

      <ContentPanel newsLiveCount={newsLiveCount} newsCount={newsCount} />
    </div>
  )
}
