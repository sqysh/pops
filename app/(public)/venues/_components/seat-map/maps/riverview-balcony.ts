import type { SeatMapData } from '../types'

/** Riverview Performing Arts Center, balcony rows A–H. Each row is numbered from the left wall down to 1. */
export const riverviewBalcony: SeatMapData = {
  stage: 'top',
  prices: { general: 35, premium: 50, ultra: 65, wheelchair: 35 },
  rows: [
    { row: 'A', x: 0, y: 0, seats: 'p49-39 _2 u38-12 _1 p11-1' },
    { row: 'B', x: 2, y: 1, seats: 'w45-44 p43-37 _1 u36-9 _1 p8-3 w2 _1 w1' },
    { row: 'C', x: 5, y: 2, seats: 'p40-35 _1 u34-7 _1 p6-1' },
    { row: 'D', x: 14, y: 3, seats: 'p22-1' },
    { row: 'E', x: 13, y: 4, seats: 'g23-1' },
    { row: 'F', x: 4, y: 5, seats: 'g39-32 _1 g31-9 _1 g8-1' },
    { row: 'G', x: 4, y: 6, seats: 'g39-32 _1 g31-9 _1 g8-1' },
    { row: 'H', x: 4, y: 7, seats: 'g39-32 _1 g31-9 _1 g8-1' }
  ]
}
