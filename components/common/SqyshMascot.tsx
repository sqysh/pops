'use client'

import { useCallback, useEffect, useId, useImperativeHandle, useRef, type Ref } from 'react'
import { createRig, REST_FRAME, type SqyshRig } from '@/lib/sqysh/rig'
import type { RigEls } from '@/lib/sqysh/render'
import { TENT_IDS, type TentId } from '@/lib/sqysh/tentacle'
import { MOVES, type MoveName } from '@/lib/sqysh/moves'

// ─── SqyshMascot ──────────────────────────────────────────────────────────────
// The squishy Sqysh, the same rig as sqysh.com. Spring physics live in lib/sqysh/rig.ts and his moves in
// lib/sqysh/moves.ts; this wraps them in an SVG coloured from the site's theme (cyan in light, violet-pink in dark).
// - Idle: breathing, tentacle sway, blinks; eyes follow the cursor (or look around, and glance at taps on touch)
// - Click/tap him: boop. With a mouse, drag him and let go
// - talking: his mouth flaps until it goes false
// - ref: { play(move) } for one-off moves a parent triggers
// - size changes: he inflates/deflates into the new size
// Only runs physics while on screen and the tab is visible.

export type SqyshHandle = { play: (move: MoveName) => void }

/** A site's own colours for him: his skin's gradient runs from `light` to `deep` and back, and `glow` is the halo behind him */
export type SqyshPalette = { light: string; deep: string; glow: string }

export const SqyshMascot = ({
  size = 130,
  onBoop,
  label = 'Sqysh says hi',
  expanded,
  talking = false,
  palette,
  ref
}: {
  size?: number
  onBoop?: () => void
  label?: string
  /** Set when he opens something, so screen readers hear whether it's open */
  expanded?: boolean
  talking?: boolean
  /** Without one he wears his own colours: cyan in light, violet-pink in dark */
  palette?: SqyshPalette
  ref?: Ref<SqyshHandle>
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const skinId = `sq-skin-${uid}`
  const glowId = `sq-glow-${uid}`
  const liftId = `sq-lift-${uid}`
  const clipId = `sq-skirt-${uid}`
  const skin = `url(#${skinId})`

  const svgRef = useRef<SVGSVGElement | null>(null)
  const rigRef = useRef<SqyshRig | null>(null)
  const dragRef = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const part = <T extends Element>(name: string) => svg.querySelector(`[data-part="${name}"]`) as T
    const els: RigEls = {
      char: part('char'),
      face: part('face'),
      body: part('body'),
      tents: Object.fromEntries(TENT_IDS.map((id) => [id, part(`t-${id}`)])) as Record<TentId, SVGPathElement>,
      eyeL: part('eyeL'),
      eyeR: part('eyeR'),
      hlL: part('hlL'),
      hlR: part('hlR'),
      browL: part('browL'),
      browR: part('browR'),
      mouth: part('mouth'),
      glow: part('glow'),
      skirtOver: part('skirtOver'),
      skirtRect: part('skirtRect'),
      liftFilter: `url(#${liftId})`
    }
    const rig = createRig({ reduced: matchMedia('(prefers-reduced-motion: reduce)').matches })
    rig.attach(els, (p) => {
      const m = els.char.getScreenCTM()
      return m ? new DOMPoint(p.x, p.y).matrixTransform(m) : null
    })
    rigRef.current = rig

    let onScreen = false
    const sync = () => (onScreen && !document.hidden ? rig.start() : rig.stop())
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })
    io.observe(svg)
    document.addEventListener('visibilitychange', sync)

    const fine = matchMedia('(pointer: fine)')
    const onMove = (e: PointerEvent) => rig.setPointer(e.clientX, e.clientY)
    const onDown = (e: PointerEvent) => {
      if (svg.contains(e.target as Node)) return // that's a boop
      rig.startle()
      if (!fine.matches) rig.glance(e.clientX, e.clientY)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)

    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      rig.dispose()
      rigRef.current = null
    }
  }, [liftId])

  useEffect(() => {
    rigRef.current?.setPx(size / 240)
  }, [size])

  // Flaps his mouth open and shut at a slightly uneven pace, so it reads as speech rather than a metronome
  useEffect(() => {
    const rig = rigRef.current
    if (!rig || !talking) return
    let open = false
    let timer: ReturnType<typeof setTimeout>
    const flap = () => {
      open = !open
      if (open) rig.mouth(5 + Math.random() * 3, 3 + Math.random() * 5)
      else rig.mouth(3, 1)
      timer = setTimeout(flap, 80 + Math.random() * 70)
    }
    flap()
    return () => {
      clearTimeout(timer)
      rig.mouth(0, 0)
    }
  }, [talking])

  // A drag owns him until it's let go
  const play = useCallback((move: MoveName) => {
    const rig = rigRef.current
    if (rig && !rig.dragging) MOVES[move](rig)
  }, [])
  useImperativeHandle(ref, () => ({ play }), [play])

  const boop = () => {
    if (suppressClick.current) return // that was a drag
    play('boop')
    onBoop?.()
  }

  // Drag him (mouse only — on touch screens a drag should scroll the page)
  const endDrag = () => {
    const d = dragRef.current
    dragRef.current = null
    if (!d?.moved) return
    rigRef.current?.endDrag()
    suppressClick.current = true
    setTimeout(() => (suppressClick.current = false), 0)
  }

  return (
    <button
      type="button"
      onClick={boop}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return
        dragRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }
      }}
      onPointerMove={(e) => {
        const d = dragRef.current
        if (!d || d.id !== e.pointerId) return
        const dx = e.clientX - d.x,
          dy = e.clientY - d.y
        if (!d.moved) {
          if (Math.hypot(dx, dy) < 5) return
          d.moved = true
          e.currentTarget.setPointerCapture(e.pointerId)
          rigRef.current?.beginDrag()
        }
        rigRef.current?.dragTo(dx, dy)
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      aria-label={label}
      aria-expanded={expanded}
      className="relative z-10 bg-transparent border-none p-0 cursor-pointer select-none"
    >
      <svg ref={svgRef} width={size} height={size * 1.08} viewBox="0 0 240 258" overflow="visible" aria-hidden="true">
        <defs>
          <linearGradient id={skinId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="170" y2="170" spreadMethod="repeat">
            {palette ? (
              <>
                <stop offset="0" stopColor={palette.light} />
                <stop offset="0.5" stopColor={palette.deep} />
                <stop offset="1" stopColor={palette.light} />
              </>
            ) : (
              <>
                <stop offset="0" className="[stop-color:#22d3ee] dark:[stop-color:#e879f9]" />
                <stop offset="0.5" className="[stop-color:#0e7490] dark:[stop-color:#a78bfa]" />
                <stop offset="1" className="[stop-color:#22d3ee] dark:[stop-color:#e879f9]" />
              </>
            )}
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              from="0 0"
              to="170 170"
              dur="5s"
              repeatCount="indefinite"
            />
          </linearGradient>
          <radialGradient id={glowId}>
            {palette ? (
              <>
                <stop offset="0" stopOpacity="0.55" stopColor={palette.glow} />
                <stop offset="1" stopOpacity="0" stopColor={palette.glow} />
              </>
            ) : (
              <>
                <stop offset="0" stopOpacity="0.55" className="[stop-color:#22d3ee] dark:[stop-color:#a78bfa]" />
                <stop offset="1" stopOpacity="0" className="[stop-color:#22d3ee] dark:[stop-color:#a78bfa]" />
              </>
            )}
          </radialGradient>
          {/* The skirt band, redrawn over a tentacle crossing in front */}
          <clipPath id={clipId}>
            <rect data-part="skirtRect" x="-400" y={REST_FRAME.skirtY} width="1200" height="600" />
          </clipPath>
          {/* Lifts that tentacle off the body: a touch brighter, with a soft shadow cast down onto his tummy only */}
          <filter id={liftId} x="-20%" y="-20%" width="140%" height="160%">
            <feComponentTransfer in="SourceGraphic" result="bright">
              <feFuncR type="linear" slope="1.12" />
              <feFuncG type="linear" slope="1.12" />
              <feFuncB type="linear" slope="1.12" />
            </feComponentTransfer>
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="blur" />
            <feOffset in="blur" dy="6" result="drop" />
            <feComposite in="drop" in2="SourceAlpha" operator="out" result="below" />
            <feFlood floodColor="#000" floodOpacity="0.22" />
            <feComposite in2="below" operator="in" result="shadow" />
            <feMerge>
              <feMergeNode in="shadow" />
              <feMergeNode in="bright" />
            </feMerge>
          </filter>
        </defs>

        {/* First paint is the rig's rest pose; the rig takes over on mount */}
        <g data-part="char" transform={REST_FRAME.char}>
          <ellipse data-part="glow" fill={`url(#${glowId})`} {...REST_FRAME.glow} />
          {TENT_IDS.map((id) => (
            <path key={id} data-part={`t-${id}`} d={REST_FRAME.tents[id]} fill={skin} />
          ))}
          <path data-part="body" d={REST_FRAME.body} fill={skin} />
          <path data-part="skirtOver" d={REST_FRAME.body} fill={skin} clipPath={`url(#${clipId})`} display="none" />
          <g data-part="face" transform={REST_FRAME.face}>
            <ellipse data-part="eyeL" fill="#0F1115" {...REST_FRAME.eyeL} />
            <ellipse data-part="eyeR" fill="#0F1115" {...REST_FRAME.eyeR} />
            <ellipse data-part="hlL" fill="#FFFFFF" {...REST_FRAME.hlL} />
            <ellipse data-part="hlR" fill="#FFFFFF" {...REST_FRAME.hlR} />
            <path data-part="browL" fill="none" stroke="#0F1115" strokeWidth={5} strokeLinecap="round" {...REST_FRAME.browL} />
            <path data-part="browR" fill="none" stroke="#0F1115" strokeWidth={5} strokeLinecap="round" {...REST_FRAME.browR} />
            <ellipse data-part="mouth" fill="#0F1115" {...REST_FRAME.mouth} />
          </g>
        </g>
      </svg>
    </button>
  )
}
