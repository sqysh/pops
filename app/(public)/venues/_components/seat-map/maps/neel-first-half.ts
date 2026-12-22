import type { SeatMapData } from '../types'

/** Neel Performing Arts Center, rows A–H. Each row is numbered from the left wall down to 1. */
export const neelFirstHalf: SeatMapData = {
  stage: 'top',
  prices: { general: 35, premium: 50, ultra: 65, wheelchair: 35 },
  rows: [
    { row: 'A', x: 5, y: 0, seats: 'g39-1' },
    { row: 'B', x: 3, y: 1, seats: 'g44-1' },
    { row: 'C', x: 2, y: 2, seats: 'u45-40 p39-1' },
    { row: 'D', x: 2, y: 3, seats: 'p45-40 u39-7 p6-1' },
    { row: 'E', x: 1, y: 4, seats: 'p46-41 u40-6 p5-1' },
    { row: 'F', x: 1, y: 5, seats: 'p46-43 u42-5 p4-1' },
    { row: 'G', x: 1, y: 6, seats: 'p47-44 u43-5 p4-1' },
    { row: 'H', x: 0, y: 7, seats: 'p48-45 u44-4 p3-1' }
  ]
}
