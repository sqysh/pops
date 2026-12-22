import type { CSSProperties } from 'react'

/*
 * Event hero backgrounds that need no photo or video, drawn in the event's
 * color (the --color-gold variables the page sets). Pinned behind the whole
 * page like the video, and still for visitors who turn motion off.
 */

const glowOf = (color: string, strength: number) => `radial-gradient(circle, color-mix(in srgb, var(${color}) ${strength}%, transparent) 0%, transparent 65%)`

/** Soft pools of the event color drifting slowly across the dark. */
function Glow() {
  const pools: [string, CSSProperties][] = [
    [glowOf('--color-gold', 30), { top: '-20%', left: '-15%', '--dx': '12vw', '--dy': '10vh', '--dur': '26s' } as CSSProperties],
    [glowOf('--color-gold-deep', 30), { bottom: '-25%', right: '-20%', '--dx': '-14vw', '--dy': '-8vh', '--dur': '32s' } as CSSProperties],
    [glowOf('--color-gold-light', 18), { top: '30%', left: '35%', '--dx': '-10vw', '--dy': '12vh', '--dur': '22s' } as CSSProperties]
  ]
  return pools.map(([background, place], i) => (
    <div key={i} className="absolute h-[80vmax] w-[80vmax] animate-bash-float motion-reduce:animate-none" style={{ ...place, background }} />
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
        <div key={i} className="absolute -top-[10%] h-[125%] w-[45vw] -translate-x-1/2 origin-top" style={{ left, rotate: angle }}>
          <div
            className="h-full w-full origin-top animate-bash-float motion-reduce:animate-none"
            style={
              {
                clipPath: BEAM,
                background: 'linear-gradient(to bottom, color-mix(in srgb, var(--color-gold-light) 35%, transparent), color-mix(in srgb, var(--color-gold) 10%, transparent) 70%, transparent)',
                filter: 'blur(6px)',
                '--rot': sweep,
                '--dur': `${9 + i * 2}s`
              } as CSSProperties
            }
          />
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-0 h-1/3" style={{ background: 'radial-gradient(ellipse at 50% 100%, color-mix(in srgb, var(--color-gold) 22%, transparent), transparent 70%)' }} />
    </>
  )
}

export function StageBackground({ kind }: { kind: 'glow' | 'spotlights' }) {
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#040608]" aria-hidden="true">
      {kind === 'glow' ? <Glow /> : <Spotlights />}
    </div>
  )
}
