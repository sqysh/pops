'use client'

import { MapPin, Car, Zap, Users } from 'lucide-react'
import type { Venue } from './venue-maps'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/venues'

/** The venue's accessibility, setting, parking and address; `stacked` keeps them in one column, for beside a seat map. */
export function VenueDetails({
  venue,
  content,
  stacked
}: {
  venue: Pick<Venue, 'accessibility' | 'setting' | 'parking' | 'address'>
  content?: unknown
  stacked?: boolean
}) {
  const { t } = pageCopy(content, pageContent)
  const fields = [
    {
      key: 'accessibility',
      icon: <Users className="w-3.5 h-3.5" />,
      label: t('venues_detail_accessibility'),
      value: venue.accessibility
    },
    {
      key: 'immersive',
      icon: <Zap className="w-3.5 h-3.5" />,
      label: t('venues_detail_immersive'),
      value: venue.setting
    },
    { key: 'parking', icon: <Car className="w-3.5 h-3.5" />, label: t('venues_detail_parking'), value: venue.parking },
    { key: 'address', icon: <MapPin className="w-3.5 h-3.5" />, label: t('venues_detail_address'), value: venue.address }
  ].filter((f) => f.value)

  return (
    <div className={`grid grid-cols-1 ${stacked ? '' : '760:grid-cols-2'} gap-px bg-white/10`}>
      {fields.map(({ key, icon, label, value }) => (
        <div key={key} className="bg-black p-4 760:p-5 flex gap-3 760:gap-4">
          <div className="w-7 h-7 760:w-8 760:h-8 rounded-full border border-white/10 flex items-center justify-center text-blaze-text shrink-0 mt-0.5">
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-changa text-[10px] uppercase tracking-[0.25em] text-blaze-text mb-1">{label}</p>
            {/* keeps the line breaks typed in Studio */}
            <p className="font-lato text-sm text-white/70 leading-relaxed whitespace-pre-line">{value}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
