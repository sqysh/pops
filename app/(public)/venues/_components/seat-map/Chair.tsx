import type { Tier } from './types'

/** The order the levels are listed in, and each one's colour, the same on every venue's map. */
export const TIERS: Tier[] = ['general', 'premium', 'ultra', 'wheelchair']

export const TIER_FILL: Record<Tier, string> = {
  general: 'fill-blue-600',
  premium: 'fill-green-600',
  ultra: 'fill-amber-500',
  wheelchair: 'fill-gray-400'
}

/** Seat-widths are drawn this many units apart; a chair is a little smaller, so neighbours don't touch. */
export const UNIT = 20

/**
 * A chair seen from above, centred on 0, 0: the cushion, with the backrest
 * behind it, away from the stage.
 */
export function Chair({
  x,
  y,
  tier,
  facing,
  ...props
}: { x: number; y: number; tier: Tier; facing: 'top' | 'bottom' } & React.SVGProps<SVGGElement>) {
  return (
    <g transform={`translate(${x} ${y})${facing === 'bottom' ? ' scale(1 -1)' : ''}`} className={TIER_FILL[tier]} {...props}>
      <rect x={-7} y={-7} width={14} height={10} rx={3} />
      <rect x={-8} y={4.5} width={16} height={3.5} rx={1.5} />
    </g>
  )
}

/** A chair for the key under the map. */
export function ChairIcon({ tier }: { tier: Tier }) {
  return (
    <svg width="14" height="14" viewBox="-9 -9 18 18" aria-hidden="true" className="shrink-0">
      <Chair x={0} y={0} tier={tier} facing="top" />
    </svg>
  )
}
