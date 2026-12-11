'use client'

import { useSyncExternalStore } from 'react'
import { AlertTriangle, ClipboardList, MessageSquare } from 'lucide-react'
import { CueBoxEvent, CueBoxEventInstance } from '@/app/types/cuebox.types'
import { buildConcertViews, nextBookable, readClientNow, readServerNow, subscribeToNothing } from './_lib/concert-health'
import { AudiencePanel } from './_components/AudiencePanel'
import { ContentPanel } from './_components/ContentPanel'
import { MailingListPanel } from './_components/MailingListPanel'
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
  sponsorsActiveCount: number
  photosCount: number
  newsCount: number
  newsLiveCount: number
  eventsCount: number
  eventsLiveCount: number
  testimonialsCount: number
  testimonialsLiveCount: number
}

export function AdminDashboardClient({
  concerts,
  instances,
  pendingInquiriesCount,
  newApplicationsCount,
  campApplicationsCount,
  mailchimpCount,
  sponsorsActiveCount,
  photosCount,
  newsCount,
  newsLiveCount,
  eventsCount,
  eventsLiveCount,
  testimonialsCount,
  testimonialsLiveCount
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

  return (
    <div className="flex flex-col gap-2">
      <TodoPanel todo={todo} />

      <div className="grid grid-cols-1 990:grid-cols-2 gap-2">
        <NextPerformancePanel next={next} daysAway={daysAway} />

        <SeasonPanel liveConcerts={liveConcerts} concertCount={views.length} upcomingCount={upcomingCount} />
      </div>

      <MailingListPanel mailchimpCount={mailchimpCount} />

      <AudiencePanel campApplicationsCount={campApplicationsCount} sponsorsActiveCount={sponsorsActiveCount} newsLiveCount={newsLiveCount} photosCount={photosCount} />

      <ContentPanel newsLiveCount={newsLiveCount} newsCount={newsCount} eventsLiveCount={eventsLiveCount} eventsCount={eventsCount} testimonialsLiveCount={testimonialsLiveCount} testimonialsCount={testimonialsCount} />
    </div>
  )
}
