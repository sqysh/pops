import type { SeatMapData } from '../types'

/** Riverview Performing Arts Center, first floor rows A–S. Each row is numbered from the left wall down to 1. */
export const riverviewFirstFloor: SeatMapData = {
  stage: 'top',
  prices: { general: 35, premium: 50, ultra: 65, wheelchair: 35 },
  rows: [
    { row: 'A', x: 10, y: 0, seats: 'g29-1' },
    { row: 'B', x: 9, y: 1, seats: 'g30-1' },
    { row: 'C', x: 9, y: 2, seats: 'g30-1' },
    { row: 'D', x: 12, y: 3, seats: 'u23-1' },
    { row: 'E', x: 7, y: 4, seats: 'u31-28 _1 u27-5 _1 u4-1' },
    { row: 'F', x: 6, y: 5, seats: 'p33-31 u30-29 _1 u28-6 _1 u5-4 p3-1' },
    { row: 'G', x: 5, y: 6, seats: 'p35-32 u31-30 _1 u29-7 _1 u6-5 p4-1' },
    { row: 'H', x: 4, y: 7, seats: 'p37-33 u32-31 _1 u30-8 _1 u7-6 p5-1' },
    { row: 'I', x: 2, y: 8, seats: 'p41-35 u34-33 _1 u32-10 _1 u9-8 p7-1' },
    { row: 'J', x: 1, y: 9, seats: 'p43-36 u35-34 _1 u33-11 _1 u10-9 p8-1' },
    { row: 'K', x: 0, y: 10, seats: 'p45-37 u36-35 _1 u34-12 _1 u11-10 p9-1' },
    { row: 'L', x: 0, y: 11, seats: 'p45-37 u36-35 _1 u34-12 _1 u11-10 p9-1' },
    { row: 'M', x: 0, y: 12, seats: 'p45-37 u36-35 _1 u34-33 p32-14 u13-12 _1 u11-10 p9-1' },
    { row: 'N', x: 1, y: 13, seats: 'p43-36 u35-34 _1 u33-32 p31-13 u12-11 _1 u10-9 p8-1' },
    { row: 'O', x: 2, y: 14, seats: 'p36-33 w32-28 _4 w27-10 _3 w9-5 p4-1' },
    { row: 'P', x: 1, y: 16, seats: 'p40-35 u34-33 _3 u32-31 p30-11 u10-9 _1 u8-7 p6-1' },
    { row: 'Q', x: 1, y: 17, seats: 'p41-36 u35-34 _2 u33-32 p31-11 u10-9 _1 u8-7 p6-1' },
    { row: 'R', x: 2, y: 18, seats: 'g40-34 _1 g33-8 _1 g7-1' },
    { row: 'S', x: 2, y: 19, seats: 'g40-34 _1 g33-8 _1 g7-1' }
  ]
}
