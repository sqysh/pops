import type { SeatMapData } from '../types'

/** Neel Performing Arts Center, rows J–S. Rows J and K are partial, so their numbers skip. Row K's right-hand group, K15–K1, is General seating with wheelchair spaces in threes, as in CueBox. */
export const neelSecondHalf: SeatMapData = {
  stage: 'top',
  prices: { general: 35, premium: 50, ultra: 65, wheelchair: 35 },
  rows: [
    { row: 'J', x: 25, y: 0, seats: 'u27-21' },
    { row: 'K', x: 5, y: 1, seats: 'u55-48 _10 u30-21 _3.5 g15 w14-12 g11-10 w9-7 g6-5 w4-2 g1' },
    { row: 'L', x: 5, y: 2, seats: 'p49-42 g41-32 p31-1' },
    { row: 'M', x: 4, y: 3, seats: 'p52-1' },
    { row: 'N', x: 3, y: 4, seats: 'p53-1' },
    { row: 'O', x: 2, y: 5, seats: 'p55-1' },
    { row: 'P', x: 3, y: 6, seats: 'g54-1' },
    { row: 'Q', x: 2, y: 7, seats: 'g55-1' },
    { row: 'R', x: 1, y: 8, seats: 'g56-1' },
    { row: 'S', x: 0, y: 9, seats: 'g59-1' }
  ]
}
