import type { CSSProperties } from 'react'

/*
 * Event hero backgrounds that need no photo or video, drawn in the event's
 * color (the --color-gold variables the page sets). Pinned behind the whole
 * page like the video, and still for visitors who turn motion off.
 */

const glowOf = (color: string, strength: number) =>
  `radial-gradient(circle, color-mix(in srgb, var(${color}) ${strength}%, transparent) 0%, transparent 65%)`

/** Soft pools of the event color drifting slowly across the dark. */
function Glow() {
  const pools: [string, CSSProperties][] = [
    [glowOf('--color-gold', 30), { top: '-20%', left: '-15%', '--dx': '12vw', '--dy': '10vh', '--dur': '26s' } as CSSProperties],
    [
      glowOf('--color-gold-deep', 30),
      { bottom: '-25%', right: '-20%', '--dx': '-14vw', '--dy': '-8vh', '--dur': '32s' } as CSSProperties
    ],
    [
      glowOf('--color-gold-light', 18),
      { top: '30%', left: '35%', '--dx': '-10vw', '--dy': '12vh', '--dur': '22s' } as CSSProperties
    ]
  ]
  return pools.map(([background, place], i) => (
    <div
      key={i}
      className="absolute h-[80vmax] w-[80vmax] animate-bash-float motion-reduce:animate-none"
      style={{ ...place, background }}
    />
  ))
}

const BEAM = 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)'

/** Stage lights sweeping down from above, with a haze where they land. */
function Spotlights() {
  const beams: [string, string, string][] = [
    // left, resting angle, sweep
    ['5%', '-28deg', '14deg'],
    ['50%', '0deg', '-10deg'],
    ['95%', '28deg', '-14deg']
  ]
  return (
    <>
      {beams.map(([left, angle, sweep], i) => (
        <div
          key={i}
          className="absolute -top-[10%] h-[125%] w-[45vw] -translate-x-1/2 origin-top"
          style={{ left, rotate: angle }}
        >
          <div
            className="h-full w-full origin-top animate-bash-float motion-reduce:animate-none"
            style={
              {
                clipPath: BEAM,
                background:
                  'linear-gradient(to bottom, color-mix(in srgb, var(--color-gold-light) 35%, transparent), color-mix(in srgb, var(--color-gold) 10%, transparent) 70%, transparent)',
                filter: 'blur(6px)',
                '--rot': sweep,
                '--dur': `${9 + i * 2}s`
              } as CSSProperties
            }
          />
        </div>
      ))}
      <div
        className="absolute inset-x-0 bottom-0 h-1/3"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, color-mix(in srgb, var(--color-gold) 22%, transparent), transparent 70%)'
        }}
      />
    </>
  )
}

const ROWS = 12
const PER_ROW = 9

/** Rows of round lights in the ceiling, shrinking into the distance, each glowing softly in its own time. */
function CeilingLights() {
  return (
    <>
      <div className="absolute inset-x-[-60%] top-[-5%] h-[200%] origin-top transform-[perspective(1100px)_rotateX(-58deg)]">
        <div className="grid h-full" style={{ gridTemplateRows: `repeat(${ROWS}, 1fr)` }}>
          {Array.from({ length: ROWS }, (_, row) => (
            <div key={row} className="flex items-center justify-around">
              {Array.from({ length: PER_ROW }, (_, i) => (
                <span
                  key={i}
                  className="h-28 w-28 rounded-full opacity-70 animate-bash-pulse motion-reduce:animate-none"
                  style={
                    {
                      background:
                        'radial-gradient(circle, #fff 0%, var(--color-gold-light) 18%, color-mix(in srgb, var(--color-gold) 45%, transparent) 40%, transparent 70%)',
                      '--dur': `${3 + ((row * 3 + i * 5) % 5)}s`,
                      animationDelay: `-${(row * 7 + i * 3) % 6}s`
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      {/* the room below the lights, catching their glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{ background: 'linear-gradient(to top, #040608 20%, transparent)' }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 15%, color-mix(in srgb, var(--color-gold) 14%, transparent), transparent 60%)'
        }}
      />
    </>
  )
}

/** Velvet stage curtains in a deep shade of the event color, lit from the front. */
function Curtain() {
  const velvet = 'color-mix(in srgb, var(--color-gold-deep) 45%, #040608)'
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          background: `repeating-linear-gradient(90deg, #040608 0, ${velvet} 2.5vw, color-mix(in srgb, var(--color-gold) 30%, #040608) 3.5vw, ${velvet} 4.5vw, #040608 7vw)`
        }}
      />
      {/* the gathered top and the floor fall into shadow; a spotlight warms the middle */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to bottom, #040608 0%, transparent 25%, transparent 65%, #040608 100%)' }}
      />
      <div
        className="absolute inset-0 opacity-80 animate-bash-pulse motion-reduce:animate-none [--dur:8s]"
        style={{
          background:
            'radial-gradient(ellipse 45% 55% at 50% 50%, color-mix(in srgb, var(--color-gold-light) 22%, transparent), transparent 70%)'
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(4,6,8,0.75) 100%)' }}
      />
    </>
  )
}

const DRAWN = { glow: Glow, spotlights: Spotlights, lights: CeilingLights, curtain: Curtain }
export type StageKind = keyof typeof DRAWN
export const isStage = (kind: string): kind is StageKind => kind in DRAWN

export function StageBackground({ kind }: { kind: StageKind }) {
  const Drawn = DRAWN[kind]
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#040608]" aria-hidden="true">
      <Drawn />
    </div>
  )
}
