import { ChairIcon } from './Chair'
import type { Bounds } from './SeatDrawing'
import type { Seat } from './types'

/**
 * The pop-up over the seat being pointed at or tapped: which seat it is, its
 * level and its price. It sits above the seat, or below one near the top, and
 * leans away from the nearer side of the screen so it stays in view.
 */
export type Lean = 'left' | 'center' | 'right'

const LEAN: Record<Lean, string> = { right: '-translate-x-4', center: '-translate-x-1/2', left: '-translate-x-[calc(100%-1rem)]' }

export function SeatTooltip({
  seat,
  lean,
  bounds,
  title,
  level,
  price
}: {
  seat: Seat
  lean: Lean
  bounds: Bounds
  title: string
  level: string
  price?: number
}) {
  const left = ((seat.x - bounds.x) / bounds.width) * 100
  const top = ((seat.y - bounds.y) / bounds.height) * 100
  const above = top > 20

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 whitespace-nowrap border border-white/15 bg-black px-3 py-2 shadow-xl ${LEAN[lean]} ${
        above ? '-translate-y-[calc(100%+12px)]' : 'translate-y-3'
      }`}
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      <p className="font-mono text-xs text-white">{title}</p>
      <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-white/70">
        <ChairIcon tier={seat.tier} />
        {level}
        {price !== undefined && <span className="text-white">· ${price}</span>}
      </p>
    </div>
  )
}
