'use client'

import { useState } from 'react'
import RiverviewPACFirstFloorSVG from '@/app/(public)/venues/_components/RiverviewPACFirstFloorSVG'
import RiverviewBalconySVG from '@/app/(public)/venues/_components/RiverviewBalconySVG'
import SCFNeelPACSVG from '@/app/(public)/venues/_components/SCFNeelPACSVG'
import SCFNeel2ndHalf from '@/app/(public)/venues/_components/SCFNeel2ndHalf'
import OperaHouseMezzAndBalc from '@/app/(public)/venues/_components/OperaHouseMezzAndBalc'
import OperaHouseMainFloor from '@/app/(public)/venues/_components/OperaHouseMainFloor'
import ParrishHsSeatmap from './ParrishHsSeatmap'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/venues'
import { EMPTY_SEAT, SeatInfo, type SVGSeatProps } from './SeatInfo'

function SeatSectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 760:gap-4 mb-4 760:mb-6">
      <div className="flex-1 h-px bg-white/10" />
      <h4 id={id} className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text shrink-0">
        {children}
      </h4>
      <div className="flex-1 h-px bg-white/10" />
    </div>
  )
}

// ── Venue seat map ────────────────────────────────────────────────────────────
export function VenueSeatMap({ seatMapId, venueId, content }: { seatMapId: any; venueId: string; content?: unknown }) {
  const { t } = pageCopy(content, pageContent)
  const [neel, setNeel] = useState<SVGSeatProps>(EMPTY_SEAT)
  const [neel2, setNeel2] = useState<SVGSeatProps>(EMPTY_SEAT)
  const [riverview, setRiverview] = useState<SVGSeatProps>(EMPTY_SEAT)
  const [riverview2, setRiverview2] = useState<SVGSeatProps>(EMPTY_SEAT)

  // overflow-x-auto lets wide SVGs scroll horizontally on small screens
  const wrap = (children: React.ReactNode) => (
    <div className="w-full overflow-x-auto -mx-4 px-4 760:mx-0 760:px-0">{children}</div>
  )

  switch (seatMapId) {
    case 'riverview':
      return (
        <div className="flex flex-col gap-8 760:gap-10">
          <section aria-labelledby={`${venueId}-floor`}>
            <SeatSectionHeading id={`${venueId}-floor`}>{t('venues_riverview_floor')}</SeatSectionHeading>
            {wrap(<RiverviewPACFirstFloorSVG setRiverview={setRiverview} />)}
            <div className="mt-3">
              <SeatInfo data={riverview} content={content} />
            </div>
          </section>
          <section aria-labelledby={`${venueId}-balcony`}>
            <SeatSectionHeading id={`${venueId}-balcony`}>{t('venues_riverview_balcony')}</SeatSectionHeading>
            {wrap(<RiverviewBalconySVG setRiverviewBalcony={setRiverview2} />)}
            <div className="mt-3">
              <SeatInfo data={riverview2} content={content} />
            </div>
          </section>
        </div>
      )

    case 'scf-neel':
      return (
        <div className="flex flex-col gap-8 760:gap-10">
          <section aria-labelledby={`${venueId}-first`}>
            <SeatSectionHeading id={`${venueId}-first`}>{t('venues_neel_first')}</SeatSectionHeading>
            {wrap(<SCFNeelPACSVG setNeel={setNeel} />)}
            <div className="mt-3">
              <SeatInfo data={neel} content={content} />
            </div>
          </section>
          <section aria-labelledby={`${venueId}-second`}>
            <SeatSectionHeading id={`${venueId}-second`}>{t('venues_neel_second')}</SeatSectionHeading>
            {wrap(<SCFNeel2ndHalf setNeel2ndHalf={setNeel2} />)}
            <div className="mt-3">
              <SeatInfo data={neel2} content={content} />
            </div>
          </section>
        </div>
      )

    case 'sarasota-opera-house':
      return (
        <div className="flex flex-col gap-8 760:gap-10">
          <section aria-labelledby={`${venueId}-mezz`}>
            <SeatSectionHeading id={`${venueId}-mezz`}>{t('venues_opera_mezz')}</SeatSectionHeading>
            {wrap(<OperaHouseMezzAndBalc content={content} />)}
          </section>
          <section aria-labelledby={`${venueId}-main`}>
            <SeatSectionHeading id={`${venueId}-main`}>{t('venues_opera_main')}</SeatSectionHeading>
            {wrap(<OperaHouseMainFloor content={content} />)}
          </section>
        </div>
      )
    case 'parrish':
      return (
        <div className="flex flex-col gap-8 760:gap-10">
          <section aria-labelledby={venueId}>
            <SeatSectionHeading id={venueId}>{t('venues_parrish_main')}</SeatSectionHeading>
            {wrap(<ParrishHsSeatmap content={content} />)}
          </section>
        </div>
      )
  }
}

// ── Venue details ─────────────────────────────────────────────────────────────
