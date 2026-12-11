'use client'

import Link from 'next/link'
import { LinkSpinner } from '@/components/common/LinkBody'
import { Panel } from './Panel'

/** What is live and what is unpublished: news, events, testimonials. */
export function ContentPanel({
  newsLiveCount,
  newsCount,
  eventsLiveCount,
  eventsCount,
  testimonialsLiveCount,
  testimonialsCount
}: {
  newsLiveCount: number
  newsCount: number
  eventsLiveCount: number
  eventsCount: number
  testimonialsLiveCount: number
  testimonialsCount: number
}) {
  return (
    <Panel title="Website content">
      <ul role="list" className="flex flex-col">
        {[
          { label: 'News', live: newsLiveCount, total: newsCount, href: '/admin/news' },
          { label: 'Events', live: eventsLiveCount, total: eventsCount, href: '/admin/events' },
          { label: 'Testimonials', live: testimonialsLiveCount, total: testimonialsCount, href: '/admin/testimonials' }
        ].map(({ label, live, total, href }) => {
          const drafts = total - live

          return (
            <li key={label} className="border-b border-neutral-200 last:border-0">
              <Link
                href={href}
                className="flex items-center justify-between gap-3 px-3 h-9 hover:bg-neutral-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset"
              >
                <span className="flex items-center gap-1.5 text-neutral-900">
                  {label}
                  <LinkSpinner />
                </span>
                <span className="text-neutral-600 tabular-nums">
                  <span className="font-semibold text-neutral-900">{live}</span> live
                  {drafts > 0 && <span className="text-neutral-500"> · {drafts} unpublished</span>}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
