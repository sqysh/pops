export type Tier = 'general' | 'premium' | 'ultra' | 'wheelchair'

/**
 * One line of seats. Positions are in seats: x 3 is three seat-widths in from the
 * left of the map, y 2 is two seat-widths down.
 *
 * `seats` reads left to right, one run per word:
 *   p33-31   premium seats 33, 32, 31
 *   g16-2/2  general seats 16, 14 … 2 (every other number)
 *   uD-A     ultra seats lettered D, C, B, A
 *   u7       a single ultra seat, 7
 *   w*2      two wheelchair spaces with no seat number
 *   _1.5     an aisle a seat and a half wide
 * The letters are g general, p premium, u ultra, w wheelchair.
 */
export interface SeatRow {
  /** the row letter, or the box number for box seats */
  row: string
  /** box seats are outlined and named together, like the Opera House's Box 10 */
  box?: boolean
  x: number
  y: number
  seats: string
}

export interface SeatMapData {
  /** which side of the drawing the stage is on; chairs face it */
  stage: 'top' | 'bottom'
  /** how far, in seats, the middle of each row bows toward the back of the hall */
  curve?: number
  /** ticket price for each level, where the venue has set ones */
  prices?: Partial<Record<Tier, number>>
  /** other things drawn on the plan, like a control booth */
  features?: { label: string; x: number; y: number; w: number; h: number }[]
  rows: SeatRow[]
}

/** One seat, placed: x and y are its centre, in seats. */
export interface Seat {
  row: string
  box?: boolean
  /** which entry in the map's rows it came from */
  line: number
  /** the seat number or letter; empty for a wheelchair space */
  number: string
  tier: Tier
  x: number
  y: number
}
