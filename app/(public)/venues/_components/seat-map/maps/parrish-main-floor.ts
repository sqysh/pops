import type { SeatMapData } from '../types'

/** Parrish Community Performing Arts Center, main floor. Rows A–T skip I and O; a cross-aisle runs between J and K. The side blocks count outward from the centre aisle in odd (left) and even (right) numbers; the centre block runs 123 … 101. Wheelchair spaces, as in CueBox: A5, A7, A6, A8 and A108–A111 at the front, T13, T15, T14 and T16 at the back. */
export const parrishMainFloor: SeatMapData = {
  stage: 'top',
  curve: 2,
  features: [{ label: 'Control booth', x: 24, y: 32.3, w: 10, h: 4.7 }],
  rows: [
    { row: 'A', x: 11.5, y: 0, seats: 'p13-9/2 w7-5/2 p3-1/2 _2 p118-112 w111-108 p107-101 _2 p2-4/2 w6-8/2 p10-14/2' },
    { row: 'B', x: 9.5, y: 1.8, seats: 'p17-1/2 _2 p118-101 _2 p2-18/2' },
    { row: 'C', x: 8, y: 3.6, seats: 'g19-15/2 p13-9/2 u7-1/2 _2 u119-118 p117-103 u102-101 _2 u2-8/2 p10-14/2 g16-20/2' },
    { row: 'D', x: 6.5, y: 5.4, seats: 'g21-15/2 p13-9/2 u7-1/2 _2 u120-101 _2 u2-8/2 p10-14/2 g16-22/2' },
    { row: 'E', x: 6.5, y: 7.2, seats: 'g21-15/2 p13-9/2 u7-1/2 _1.5 u121-101 _1.5 u2-8/2 p10-14/2 g16-22/2' },
    { row: 'F', x: 5, y: 9, seats: 'g23-15/2 p13-9/2 u7-1/2 _1.5 u122-101 _1.5 u2-8/2 p10-14/2 g16-24/2' },
    { row: 'G', x: 3.5, y: 10.8, seats: 'g25-15/2 p13-9/2 u7-1/2 _2.5 u121-101 _2.5 u2-8/2 p10-14/2 g16-26/2' },
    { row: 'H', x: 2.5, y: 12.5, seats: 'g27-15/2 p13-9/2 u7-1/2 _2 u122-101 _2 u2-8/2 p10-14/2 g16-28/2' },
    { row: 'J', x: 2, y: 14.3, seats: 'g27-15/2 p13-9/2 u7-1/2 _2 u123-101 _2 u2-8/2 p10-14/2 g16-28/2' },
    { row: 'K', x: 1, y: 20.1, seats: 'p29-21/2 u19-1/2 _2.5 u122-101 _2.5 u2-20/2 p22-30/2' },
    { row: 'L', x: 0, y: 21.9, seats: 'g31-23/2 p21-11/2 u9-1/2 _2 u123-101 _2 u2-10/2 p12-22/2 g24-32/2' },
    { row: 'M', x: 0, y: 23.7, seats: 'g31-23/2 p21-11/2 u9-1/2 _2.5 u122-101 _2.5 u2-10/2 p12-22/2 g24-32/2' },
    { row: 'N', x: 0, y: 25.5, seats: 'g31-23/2 p21-1/2 _2 p123-101 _2 p2-22/2 g24-32/2' },
    { row: 'P', x: 0, y: 27.3, seats: 'g31-23/2 p21-1/2 _2.5 p122-101 _2.5 p2-22/2 g24-32/2' },
    { row: 'Q', x: 0, y: 29.1, seats: 'g31-1/2 _2 g123-101 _2 g2-32/2' },
    { row: 'R', x: 0, y: 30.9, seats: 'g31-1/2 _2 g122-117 _11 g106-101 _2 g2-32/2' },
    { row: 'S', x: 0, y: 32.7, seats: 'g31-1/2 _2 g123-118 _11 g106-101 _2 g2-32/2' },
    { row: 'T', x: 2, y: 34.5, seats: 'g27-17/2 w15-13/2 g11-1/2 _27.5 g2-12/2 w14-16/2 g18-28/2' }
  ]
}
