import { memo } from 'react'
import { Chair, UNIT } from './Chair'
import type { Seat, SeatMapData } from './types'

// room around the seats, in seats: row letters at the sides, the stage at the front
const SIDE = 2.2
const STAGE_GAP = 1.6
const STAGE_HEIGHT = 1.6
const BOX_PAD = 0.65

const LABEL = 'fill-white/50 font-mono'

export interface Bounds {
  x: number
  y: number
  width: number
  height: number
}

/** The area the drawing covers, in seats: every seat, its row letters, the boxes' names and the stage. */
export function boundsOf(map: SeatMapData, seats: Seat[]): Bounds {
  const xs = seats.map((s) => s.x)
  const ys = seats.map((s) => s.y)
  const top = Math.min(...ys) - (map.stage === 'top' ? STAGE_GAP + STAGE_HEIGHT + 0.6 : seats.some((s) => s.box) ? 1.8 : 1)
  const bottom = Math.max(...ys) + (map.stage === 'bottom' ? STAGE_GAP + STAGE_HEIGHT + 0.6 : 1)
  const x = Math.min(...xs) - SIDE
  return { x, y: top, width: Math.max(...xs) + SIDE - x, height: bottom - top }
}

/** The first and last seat of each row entry, where its letter goes. */
function rowEnds(seats: Seat[]) {
  const ends = new Map<number, { first: Seat; last: Seat }>()
  for (const seat of seats) {
    if (seat.box) continue
    const end = ends.get(seat.line)
    if (!end) ends.set(seat.line, { first: seat, last: seat })
    else end.last = seat
  }
  return [...ends.values()]
}

/** Each box's outline, around all of its seats. */
function boxesOf(seats: Seat[]) {
  const boxes = new Map<string, { x0: number; x1: number; y0: number; y1: number }>()
  for (const { box, row, x, y } of seats) {
    if (!box) continue
    const b = boxes.get(row)
    if (!b) boxes.set(row, { x0: x, x1: x, y0: y, y1: y })
    else Object.assign(b, { x0: Math.min(b.x0, x), x1: Math.max(b.x1, x), y0: Math.min(b.y0, y), y1: Math.max(b.y1, y) })
  }
  return [...boxes].map(([name, b]) => ({
    name,
    x: b.x0 - BOX_PAD,
    y: b.y0 - BOX_PAD,
    w: b.x1 - b.x0 + BOX_PAD * 2,
    h: b.y1 - b.y0 + BOX_PAD * 2
  }))
}

/**
 * The plan of the hall: chairs coloured by level, row letters at both ends of
 * each row, boxes outlined, and the stage. Seats carry data-i, their place in
 * `seats`, for the map's pointer handling. Drawn once; the highlight sits on top.
 */
export const SeatDrawing = memo(function SeatDrawing({
  map,
  seats,
  bounds,
  stageLabel,
  boxLabel
}: {
  map: SeatMapData
  seats: Seat[]
  bounds: Bounds
  stageLabel: string
  /** a box's name, with {box} for its number; a string rather than a function so hovering doesn't redraw every chair */
  boxLabel: string
}) {
  const u = (v: number) => v * UNIT
  const stageW = Math.max(8, bounds.width * 0.4)
  const stageY = map.stage === 'top' ? bounds.y + 0.3 : bounds.y + bounds.height - STAGE_HEIGHT - 0.3

  return (
    <>
      <rect
        x={u(bounds.x + (bounds.width - stageW) / 2)}
        y={u(stageY)}
        width={u(stageW)}
        height={u(STAGE_HEIGHT)}
        className="fill-white/5 stroke-white/15"
      />
      <text
        x={u(bounds.x + bounds.width / 2)}
        y={u(stageY + STAGE_HEIGHT / 2)}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={10}
        letterSpacing={3}
        className={LABEL}
      >
        {stageLabel.toUpperCase()}
      </text>

      {map.features?.map((f) => (
        <g key={f.label}>
          <rect x={u(f.x - 0.5)} y={u(f.y - 0.5)} width={u(f.w)} height={u(f.h)} className="fill-white/5 stroke-white/15" />
          <text
            x={u(f.x - 0.5 + f.w / 2)}
            y={u(f.y - 0.5 + f.h / 2)}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={9}
            letterSpacing={2}
            className={LABEL}
          >
            {f.label.toUpperCase()}
          </text>
        </g>
      ))}

      {boxesOf(seats).map((b) => (
        <g key={b.name}>
          <rect x={u(b.x)} y={u(b.y)} width={u(b.w)} height={u(b.h)} rx={3} className="fill-none stroke-white/20" />
          <text x={u(b.x + b.w / 2)} y={u(b.y) - 5} textAnchor="middle" fontSize={10} className={LABEL}>
            {boxLabel.replace('{box}', b.name)}
          </text>
        </g>
      ))}

      {rowEnds(seats).map(({ first, last }) => (
        <g key={`${first.line}`} fontSize={10} className={LABEL} dominantBaseline="central">
          <text x={u(first.x - 0.85)} y={u(first.y)} textAnchor="end">
            {first.row}
          </text>
          <text x={u(last.x + 0.85)} y={u(last.y)}>
            {last.row}
          </text>
        </g>
      ))}

      <g className="cursor-pointer">
        {seats.map((seat, i) => (
          <Chair key={i} data-i={i} x={u(seat.x)} y={u(seat.y)} tier={seat.tier} facing={map.stage} />
        ))}
      </g>
    </>
  )
})
