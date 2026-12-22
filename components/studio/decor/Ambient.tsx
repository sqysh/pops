import type { CSSProperties } from 'react'
import type { Decor } from '@/lib/studio/decor'
import { GalaBubbles } from './GalaBubbles'

/*
 * The gala theme's moving backgrounds, drawn in the event's color (the
 * --color-gold variables the page sets). Places are fixed rather than random,
 * so the server and the browser draw the same thing. Decorative only, and still
 * for visitors who turn motion off.
 */

/** top, left (percent), size (px), drift (px), seconds, delay (seconds) */
type Spot = [number, number, number, number, number, number]

const at = ([top, left, , drift, dur, delay]: Spot) =>
  ({ top: `${top}%`, left: `${left}%`, '--dy': `${drift}px`, '--dur': `${dur}s`, animationDelay: `-${delay}s` }) as CSSProperties

const NOTES: [Spot, string][] = [
  [[12, 8, 40, 18, 7, 0], '♪'],
  [[22, 82, 48, -22, 9, 2], '♫'],
  [[58, 14, 32, -16, 8, 4], '♬'],
  [[70, 74, 44, 20, 10, 1], '♩'],
  [[35, 45, 26, -12, 6, 3], '♪'],
  [[82, 38, 36, 14, 8, 5], '♫'],
  [[8, 60, 28, 16, 7, 6], '♩'],
  [[46, 92, 30, -18, 9, 2], '♬']
]

function Notes() {
  return NOTES.map(([spot, glyph], i) => (
    <span
      key={i}
      className="absolute font-serif leading-none text-gold opacity-35 drop-shadow-[0_0_12px_color-mix(in_srgb,var(--color-gold)_60%,transparent)] [--rot:12deg] animate-bash-float motion-reduce:animate-none"
      style={{ ...at(spot), fontSize: spot[2] }}
    >
      {glyph}
    </span>
  ))
}

const SPARKLES: Spot[] = [
  [10, 12, 18, 0, 2.4, 0],
  [18, 70, 12, 0, 3.1, 1.2],
  [32, 28, 10, 0, 2.7, 0.6],
  [40, 88, 16, 0, 3.4, 2],
  [55, 6, 12, 0, 2.2, 1.5],
  [62, 52, 20, 0, 3.8, 0.3],
  [74, 80, 10, 0, 2.6, 2.4],
  [86, 22, 14, 0, 3, 0.9],
  [28, 50, 8, 0, 2.1, 1.8],
  [90, 64, 12, 0, 3.3, 0.4],
  [6, 40, 10, 0, 2.9, 2.7],
  [48, 36, 8, 0, 2.5, 1.1]
]

// a four-pointed star
const SPARK = 'M12 0C12.6 7.6 16.4 11.4 24 12C16.4 12.6 12.6 16.4 12 24C11.4 16.4 7.6 12.6 0 12C7.6 11.4 11.4 7.6 12 0Z'

function Sparkles() {
  return SPARKLES.map((spot, i) => (
    <svg
      key={i}
      viewBox="0 0 24 24"
      width={spot[2]}
      height={spot[2]}
      fill="var(--color-gold-light)"
      className="absolute opacity-30 drop-shadow-[0_0_6px_var(--color-gold-light)] animate-bash-pulse motion-reduce:animate-none motion-reduce:opacity-50"
      style={at(spot)}
    >
      <path d={SPARK} />
    </svg>
  ))
}

const PARTICLES: Spot[] = Array.from({ length: 32 }, (_, i) => [
  // spread evenly down and across, rising at different speeds
  25 + ((i * 37) % 75),
  (i * 43) % 100,
  3 + (i % 3) * 1.5,
  -(120 + ((i * 29) % 160)),
  9 + ((i * 7) % 9),
  (i * 1.3) % 12
])

function Particles() {
  return PARTICLES.map((spot, i) => (
    <span
      key={i}
      className={`absolute rounded-full opacity-0 animate-bash-rise motion-reduce:animate-none motion-reduce:opacity-40 ${i % 3 ? 'bg-gold' : 'bg-white/70'} shadow-[0_0_8px_var(--color-gold)]`}
      style={{ ...at(spot), width: spot[2], height: spot[2] }}
    />
  ))
}

/** The block's moving background, if it has one. */
export function Ambient({ kind }: { kind: Decor['ambient'] }) {
  if (!kind) return null
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {kind === 'bubbles' ? <GalaBubbles /> : kind === 'notes' ? <Notes /> : kind === 'sparkles' ? <Sparkles /> : <Particles />}
    </div>
  )
}
