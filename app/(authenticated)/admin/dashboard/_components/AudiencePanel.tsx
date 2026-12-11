'use client'

import Link from 'next/link'
import { LinkSpinner } from '@/components/common/LinkBody'
import { Panel } from './Panel'

/** Counts that link to their admin screens: applications, sponsors, news, photos. */
export function AudiencePanel({
  campApplicationsCount,
  sponsorsActiveCount,
  newsLiveCount,
  photosCount
}: {
  campApplicationsCount: number
  sponsorsActiveCount: number
  newsLiveCount: number
  photosCount: number
}) {
  return (
    <Panel title="Audience">
      <dl className="grid grid-cols-2 760:grid-cols-4 divide-x divide-y 760:divide-y-0 divide-neutral-200">
        {[
          { label: 'Camp applications', value: campApplicationsCount, href: '/admin/camp-applications' },
          { label: 'Active sponsors', value: sponsorsActiveCount, href: '/admin/sponsors' },
          { label: 'News articles', value: newsLiveCount, href: '/admin/news' },
          { label: 'Photos', value: photosCount, href: '/admin/gallery' }
        ].map(({ label, value, href }) => (
          <Link
            key={label}
            href={href}
            className="px-3 py-3 hover:bg-neutral-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset"
          >
            <dd className="text-2xl font-bold tabular-nums text-neutral-900">{value.toLocaleString()}</dd>
            <dt className="flex items-center gap-1.5 text-neutral-600 mt-0.5">
              {label}
              <LinkSpinner />
            </dt>
          </Link>
        ))}
      </dl>
    </Panel>
  )
}
