import { readSeats } from './seat-map/parse'
import type { SeatMapData } from './seat-map/types'
import { neelFirstHalf } from './seat-map/maps/neel-first-half'
import { neelSecondHalf } from './seat-map/maps/neel-second-half'
import { operaMainFloor } from './seat-map/maps/opera-main-floor'
import { operaMezzanine } from './seat-map/maps/opera-mezzanine'
import { parrishMainFloor } from './seat-map/maps/parrish-main-floor'
import { riverviewBalcony } from './seat-map/maps/riverview-balcony'
import { riverviewFirstFloor } from './seat-map/maps/riverview-first-floor'

export type SeatMapId = 'riverview' | 'scf-neel' | 'sarasota-opera-house' | 'parrish'

/** Which seat maps a venue has, by its name in the admin's Venues page. */
export const VENUE_SEATMAP: Record<string, SeatMapId> = {
  'Riverview Performing Arts Center': 'riverview',
  'Neel Performing Arts Center': 'scf-neel',
  'Sarasota Opera House': 'sarasota-opera-house',
  'Parrish Community Performing Arts Center': 'parrish'
}

/** Each venue's maps, ground floor first, with the wording id of each one's name. */
export const VENUE_MAPS: Record<SeatMapId, { key: string; heading: string; map: SeatMapData }[]> = {
  riverview: [
    { key: 'floor', heading: 'venues_riverview_floor', map: riverviewFirstFloor },
    { key: 'balcony', heading: 'venues_riverview_balcony', map: riverviewBalcony }
  ],
  'scf-neel': [
    { key: 'first', heading: 'venues_neel_first', map: neelFirstHalf },
    { key: 'second', heading: 'venues_neel_second', map: neelSecondHalf }
  ],
  'sarasota-opera-house': [
    { key: 'main', heading: 'venues_opera_main', map: operaMainFloor },
    { key: 'mezz', heading: 'venues_opera_mezz', map: operaMezzanine }
  ],
  parrish: [{ key: 'parrish', heading: 'venues_parrish_main', map: parrishMainFloor }]
}

/** Seats across all of a venue's maps; the admin's capacity is used for a venue without one. */
export function seatTotal(id: SeatMapId | undefined) {
  return id ? VENUE_MAPS[id].reduce((n, { map }) => n + readSeats(map).length, 0) : undefined
}

/** The venue's name in a tab: "Sarasota Opera House" → "Opera House", "Neel Performing Arts Center" → "Neel". */
export const shortName = (name: string) =>
  name
    .replace(/\s+(Community\s+)?Performing Arts Center$/i, '')
    .replace(/^Sarasota\s+/i, '')
    .trim() || name

/** The venue's part of the page address, /venues#neel. */
export const venueSlug = (name: string) =>
  shortName(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
