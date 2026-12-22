import type { SeatMapData } from '../types'

/** Sarasota Opera House, mezzanine (AA–CC) and balcony (DD–OO). Left blocks count even numbers down to the aisle, centre blocks run in the 100s, right blocks count odd numbers up from the aisle. */
export const operaMezzanine: SeatMapData = {
  stage: 'bottom',
  rows: [
    { row: 'OO', x: 0, y: 0, seats: 'g30-2/2 _1 g112-101 _1 g1-29/2' },
    { row: 'NN', x: 4, y: 1.3, seats: 'g22-2/2 _0.5 g113-101 _0.5 g1-21/2' },
    { row: 'MM', x: 4, y: 2.6, seats: 'g22-2/2 _0.5 g113-101 _0.5 g1-21/2' },
    { row: 'LL', x: 4, y: 3.9, seats: 'g22-2/2 _0.5 g113-101 _0.5 g1-21/2' },
    { row: 'KK', x: 4, y: 5.2, seats: 'g22-2/2 _0.5 g113-101 _0.5 g1-21/2' },
    { row: 'JJ', x: 7, y: 6.5, seats: 'g16-2/2 _0.5 g113-101 _0.5 g1-15/2' },
    { row: 'HH', x: 7, y: 7.8, seats: 'g16-10/2 p8-2/2 _0.5 p113-101 _0.5 p1-7/2 g9-15/2' },
    { row: 'GG', x: 7, y: 9.1, seats: 'p16-2/2 _0.5 p113-101 _0.5 p1-15/2' },
    { row: 'FF', x: 7, y: 10.4, seats: 'p16-2/2 _0.5 p113-101 _0.5 p1-15/2' },
    { row: 'EE', x: 7, y: 11.7, seats: 'p16-2/2 _0.5 p113-101 _0.5 p1-15/2' },
    { row: 'DD', x: 7, y: 13, seats: 'p16-2/2 _0.5 p113-101 _0.5 p1-15/2' },
    { row: 'CC', x: 4.5, y: 17.1, seats: 'p24-10/2 _0.5 u8-2/2 _0.5 u108-101 _0.5 u1-7/2 _0.5 p9-23/2' },
    { row: 'BB', x: 4.5, y: 18.4, seats: 'p24-10/2 _0.5 u8-2/2 _0.5 u108-101 _0.5 u1-7/2 _0.5 p9-23/2' },
    { row: 'AA', x: 4.5, y: 19.7, seats: 'p24-10/2 _0.5 u8-2/2 _0.5 u108-101 _0.5 u1-7/2 _0.5 p9-23/2' }
  ]
}
