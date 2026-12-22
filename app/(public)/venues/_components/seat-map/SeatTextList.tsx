import { ranges } from './parse'
import type { Seat, SeatMapData, Tier } from './types'

/**
 * The seats as text, row by row, with each level's seat numbers and price: what
 * the drawing shows, for keyboard and screen reader users and anyone who'd rather read.
 */
export function SeatTextList({
  map,
  seats,
  summary,
  rowLabel,
  seatsLabel,
  levelLabel
}: {
  map: SeatMapData
  seats: Seat[]
  summary: string
  rowLabel: (seat: Seat) => string
  seatsLabel: (seats: string, level: string) => string
  levelLabel: (tier: Tier) => string
}) {
  // rows in the order the map lists them; a row split into several entries (a box's two lines) is one row here
  const rows = new Map<string, { first: Seat; tiers: Map<Tier, string[]> }>()
  for (const seat of seats) {
    const key = `${seat.box ? 'box' : 'row'}-${seat.row}`
    if (!rows.has(key)) rows.set(key, { first: seat, tiers: new Map() })
    const { tiers } = rows.get(key)!
    if (!tiers.has(seat.tier)) tiers.set(seat.tier, [])
    tiers.get(seat.tier)!.push(seat.number)
  }

  return (
    <details className="mt-3 font-lato text-sm text-white/80">
      <summary className="cursor-pointer py-2 font-changa text-xs uppercase tracking-[0.2em] text-blaze-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
        {summary}
      </summary>
      <ul className="mt-2 space-y-1">
        {/* rows as the map lists them, then the boxes in number order */}
        {[...rows]
          .sort(
            ([, a], [, b]) =>
              Number(!!a.first.box) - Number(!!b.first.box) || (a.first.box ? Number(a.first.row) - Number(b.first.row) : 0)
          )
          .map(([key, { first, tiers }]) => (
            <li key={key}>
              <span className="text-white">{rowLabel(first)}</span>{' '}
              {[...tiers]
                .map(([tier, numbers]) => {
                  // wheelchair spaces carry no seat number
                  const numbered = numbers.filter(Boolean)
                  const price = map.prices?.[tier]
                  const text = numbered.length ? seatsLabel(ranges(numbered), levelLabel(tier)) : levelLabel(tier)
                  return `${text}${price !== undefined ? ` ($${price})` : ''}`
                })
                .join('; ')}
            </li>
          ))}
      </ul>
    </details>
  )
}
