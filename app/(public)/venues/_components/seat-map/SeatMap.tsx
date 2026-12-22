'use client'

import { useCallback, useMemo, useState } from 'react'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/venues'
import { ChairIcon, TIERS, UNIT } from './Chair'
import { readSeats } from './parse'
import { SeatDrawing, boundsOf } from './SeatDrawing'
import { SeatTextList } from './SeatTextList'
import { SeatTooltip, type Lean } from './SeatTooltip'
import type { Seat, SeatMapData, Tier } from './types'

interface Pointed {
  /** the seat's place in `seats` */
  i: number
  lean: Lean
}

/** Wide maps shrink to fit, down to this share of full size; narrower than that, they scroll sideways. */
const MIN_SCALE = 0.55

/**
 * One venue seat map, drawn the same way for every hall: chairs coloured by
 * level, a key with each level's price, a pop-up for the seat pointed at or
 * tapped, and the seats as a text list underneath.
 */
export function SeatMap({ map, labelledBy, content }: { map: SeatMapData; labelledBy: string; content?: unknown }) {
  const { t } = pageCopy(content, pageContent)
  const seats = useMemo(() => readSeats(map), [map])
  const bounds = useMemo(() => boundsOf(map, seats), [map, seats])
  const [hovered, setHovered] = useState<Pointed | null>(null)
  const [picked, setPicked] = useState<Pointed | null>(null)
  const shown = hovered ?? picked
  const seat = shown && seats[shown.i]

  const level = useCallback((tier: Tier) => t(`venues_seatmap_tier_${tier}`), [t])
  const boxLabel = useCallback((box: string) => t('venues_seatmap_box', { box }), [t])
  const title = (s: Seat) => {
    const where = s.box ? boxLabel(s.row) : t('venues_seat_list_row', { row: s.row }).replace(/:$/, '')
    if (!s.number) return where
    return s.box ? `${where} · ${s.number}` : t('venues_seatmap_tooltip', { row: s.row, seat: s.number })
  }

  // one handler for every chair: each carries its place in `seats`. Where on screen it was
  // pointed at decides which way the pop-up leans, so on a phone it stays in the part of the map in view.
  const seatAt = (e: React.MouseEvent): Pointed | null => {
    const i = (e.target as Element).closest('[data-i]')?.getAttribute('data-i')
    if (i == null) return null
    const view = e.currentTarget.closest('[role=group]')!.getBoundingClientRect()
    const across = (e.clientX - view.left) / view.width
    return { i: Number(i), lean: across < 0.3 ? 'right' : across > 0.7 ? 'left' : 'center' }
  }

  const tiers = TIERS.filter((tier) => seats.some((s) => s.tier === tier))

  return (
    <>
      {/* focusable so a keyboard user can scroll a map wider than the screen */}
      <div
        tabIndex={0}
        role="group"
        aria-labelledby={labelledBy}
        className="w-full overflow-x-auto -mx-4 px-4 760:mx-0 760:px-0 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <div
          className="relative mx-auto"
          style={{ width: '100%', maxWidth: bounds.width * UNIT, minWidth: bounds.width * UNIT * MIN_SCALE }}
        >
          {/* the drawing is for the eye; screen readers get the list below instead of hundreds of chairs */}
          <svg
            viewBox={`${bounds.x * UNIT} ${bounds.y * UNIT} ${bounds.width * UNIT} ${bounds.height * UNIT}`}
            className="block w-full h-auto select-none"
            aria-hidden="true"
            onPointerOver={(e) => setHovered(seatAt(e))}
            onPointerLeave={() => setHovered(null)}
            onClick={(e) => setPicked(seatAt(e))}
          >
            <SeatDrawing
              map={map}
              seats={seats}
              bounds={bounds}
              stageLabel={t('venues_seatmap_stage')}
              boxLabel={boxLabel('{box}')}
            />
            {seat && (
              <rect
                x={seat.x * UNIT - 10}
                y={seat.y * UNIT - 10}
                width={20}
                height={20}
                rx={4}
                className="fill-none stroke-white pointer-events-none"
                strokeWidth={2}
              />
            )}
          </svg>
          {seat && (
            <SeatTooltip
              seat={seat}
              lean={shown.lean}
              bounds={bounds}
              title={title(seat)}
              level={level(seat.tier)}
              price={map.prices?.[seat.tier]}
            />
          )}
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        {tiers.map((tier) => (
          <li key={tier} className="flex items-center gap-2 font-mono text-[11px] text-white/70">
            <ChairIcon tier={tier} />
            {level(tier)}
            {map.prices?.[tier] !== undefined && <span className="text-white">${map.prices[tier]}</span>}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-center font-changa text-[10px] uppercase tracking-[0.2em] text-white/60" aria-hidden="true">
        {t('venues_seat_info_empty')}
      </p>

      <SeatTextList
        map={map}
        seats={seats}
        summary={t('venues_seat_list_summary')}
        rowLabel={(s) => (s.box ? `${boxLabel(s.row)}:` : t('venues_seat_list_row', { row: s.row }))}
        seatsLabel={(numbers, lvl) => t('venues_seat_list_seats', { seats: numbers, level: lvl })}
        levelLabel={level}
      />
    </>
  )
}
