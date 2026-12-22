import { bodyBox, createBody, PIVOT, pinPos, stepBody } from './body'
import { createFace, EYES_FREE, faceAttrs, type EyeFit } from './face'
import { clamp, closedSmooth, f1, rad, type Pt } from './math'
import { applyFrame, placeTentacle, type Frame, type RigEls } from './render'
import { spring, stepSpring, Z_MUL } from './spring'
import { createTents, stepTentacle, tentacleD, tentSprings, type Tent, type TentId } from './tentacle'
import { yetiAttrs } from './yeti'

// ─── Sqysh rig ────────────────────────────────────────────────────────────────
// Spring physics for the mascot, framework-free: a jelly body (body.ts),
// tentacles that trail and overshoot (tentacle.ts), and a face that squashes
// with him (face.ts). Moves (moves.ts) only set targets here — the springs do
// the in-betweening, which is why eyes react first, the body follows and the
// tentacles settle last. render.ts writes frames into the SVG. Creating a rig
// touches no DOM, so REST_FRAME renders identically on the server.

type Limb = { base?: number; curl?: number; len?: number; thick?: number; bulge?: number; tone?: number }

export const createRig = ({ reduced = false }: { reduced?: boolean } = {}) => {
  // Reduced motion: same poses, no overshoot or jiggle
  const zMul = reduced ? 2.5 : Z_MUL
  const body = createBody()
  const tents = createTents(body.pts)
  const T = Object.fromEntries(tents.map((t) => [t.id, t])) as Record<TentId, Tent>
  const face = createFace()
  let eyeFit = EYES_FREE

  let time = 0
  let jitter = { x: 0, y: 0, a: 0 }
  let jitterAt = 0
  let nextBlink = 0
  let nextIdleLook = 0
  let glanceUntil = 0
  let pointer: (Pt & { at: number }) | null = null
  let px = 1 // CSS px per rig unit
  let pxSet = false
  let dragHist: (Pt & { t: number })[] = []
  let timers: ReturnType<typeof setTimeout>[] = []
  const fxTimers: ReturnType<typeof setTimeout>[] = []
  let raf = 0
  let last = 0
  let els: RigEls | null = null
  let toScreen: ((p: Pt) => Pt | null) | null = null

  // ── simulation ─────────────────────────────────────────────────────────────
  const step = (h: number) => {
    time += h
    springs.forEach((s) => stepSpring(s, h, zMul))
    if (rig.dragging) {
      rig.offX.v = 0
      rig.offY.v = 0
    }
    if (rig.armLock) {
      const vis = rig.size.x * px
      for (const t of [T.armL, T.armR]) {
        t.len.x = t.len.t = (rig.armLock.len * rig.armLock.vis) / vis
        t.thick.x = t.thick.t = (rig.armLock.thick * rig.armLock.vis) / vis
        t.len.v = t.thick.v = 0
      }
    }

    const breath = reduced ? 0 : Math.sin(time * 2.3)
    const a = rig.tilt.x + jitter.a
    const cos = Math.cos(a),
      sin = Math.sin(a)
    stepBody(body, h, {
      sx: rig.pose.sx * (1 - 0.012 * breath),
      sy: rig.pose.sy * (1 + 0.018 * breath),
      cos,
      sin,
      ox: PIVOT.x + rig.offX.x + jitter.x,
      oy: PIVOT.y + rig.pose.y + rig.offY.x + jitter.y,
      zMul
    })
    for (const t of tents) {
      const pos = pinPos(body.pts, t.pin, rig.pose.sx, rig.pose.sy, cos, sin)
      stepTentacle(t, h, pos, { parent: a, time, calm: reduced, zMul })
    }
  }

  // Everything the SVG needs, as attribute values
  const compute = (): Frame => {
    const box = bodyBox(body.pts)
    const { minX, maxX, minY, maxY } = box
    const cx = (minX + maxX) / 2,
      cy = (minY + maxY) / 2
    const features = faceAttrs(face, box, body.restBox, eyeFit)
    return {
      char: `translate(${PIVOT.x} ${PIVOT.y}) scale(${rig.size.x.toFixed(4)}) translate(${-PIVOT.x} ${-PIVOT.y})`,
      face: `rotate(${(((rig.tilt.x + jitter.a) * 180) / Math.PI).toFixed(2)} ${f1(cx)} ${f1(cy)})`,
      body: closedSmooth(body.pts),
      tents: Object.fromEntries(tents.map((t) => [t.id, tentacleD(t)])) as Record<TentId, string>,
      ...features,
      ...yetiAttrs(body, box, features),
      // A soft glow behind him for the grow — cheaper than a CSS filter
      glow: {
        cx: f1(cx),
        cy: f1(cy),
        rx: f1((maxX - minX) * 0.75),
        ry: f1((maxY - minY) * 0.75),
        opacity: (0.9 * rig.surge.x).toFixed(3)
      },
      skirtY: maxY - 26
    }
  }

  // ── loop ───────────────────────────────────────────────────────────────────
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (now > jitterAt) {
      const amp = reduced ? 0 : rig.trem.x
      jitter = {
        x: (Math.random() - 0.5) * 3 * amp,
        y: (Math.random() - 0.5) * 2 * amp,
        a: (Math.random() - 0.5) * rad(1.6) * amp
      }
      jitterAt = now + 33
    }
    if (!rig.eyeLock) idleEyes(now)
    const n = Math.ceil(dt / (1 / 240))
    for (let i = 0; i < n; i++) step(dt / n)
    if (els)
      applyFrame(
        els,
        compute(),
        tents.some((t) => t.front)
      )
    raf = requestAnimationFrame(frame)
  }

  // Effects a new move shouldn't cancel (blinks, glances)
  const fx = (ms: number, fn: () => void) => {
    fxTimers.push(setTimeout(fn, ms))
    if (fxTimers.length > 32) fxTimers.splice(0, 16)
  }
  const ifFree = (fn: () => void) => () => {
    if (!rig.eyeLock) fn()
  }

  const idleEyes = (now: number) => {
    if (now > nextBlink) {
      face.eyeOpen.t = 0.06
      fx(
        110,
        ifFree(() => (face.eyeOpen.t = 1))
      )
      nextBlink = now + 2500 + Math.random() * 2500
    }
    if (now < glanceUntil) return
    // Eyes follow the cursor; with no recent cursor, look around now and then
    if (pointer && now - pointer.at < 4000 && toScreen) {
      const e = toScreen({ x: 120, y: 105 })
      if (e) {
        face.lookX.t = clamp((pointer.x - e.x) / 260, -1, 1) * 7
        face.lookY.t = clamp((pointer.y - e.y) / 260, -1, 1) * 4
      }
    } else if (now > nextIdleLook) {
      face.lookX.t = -7
      fx(
        900,
        ifFree(() => (face.lookX.t = 7))
      )
      fx(
        1800,
        ifFree(() => (face.lookX.t = 0))
      )
      nextIdleLook = now + 5000 + Math.random() * 2000
    }
  }

  // ── pose vocabulary for moves ────────────────────────────────────────────────
  // Bring a tentacle in front of the body (or back) — see placeTentacle
  const setFront = (id: TentId, front: boolean) => {
    T[id].front = front
    if (els)
      placeTentacle(
        els,
        id,
        front,
        tents.some((t) => t.front)
      )
  }
  const look = (x: number, y: number) => {
    face.lookX.t = x
    face.lookY.t = y
  }
  const mouth = (rx: number, ry: number) => {
    face.mouthRx.t = rx
    face.mouthRy.t = ry
  }
  const brows = (o: number, y: number, a: number) => {
    face.browO.t = o
    face.browY.t = y
    face.browA.t = a
  }
  const clearMoves = () => {
    timers.forEach(clearTimeout)
    timers = []
  }
  const restPose = () => {
    Object.assign(rig.pose, { sx: 1, sy: 1, y: 0 })
    rig.tilt.t = 0
    face.turn.t = 0
    rig.armLock = null
    tents.forEach((t) => {
      t.base = rad(t.rest)
      t.curl = rad(t.restCurl)
      t.len.t = 1
      t.thick.t = 1
      t.bulge.t = 0
      t.tone = 1
      if (t.front) setFront(t.id, false)
    })
    face.eyeOpen.t = 1
    brows(0, 0, 0)
    mouth(0, 0)
    rig.surge.t = 0
    rig.trem.t = 0
    if (!rig.dragging) {
      rig.offX.t = 0
      rig.offY.t = 0
    }
  }

  const rig = {
    reduced,
    pose: { sx: 1, sy: 1, y: 0 },
    tilt: spring(0, 160, 0.28),
    offX: spring(0, 140, 0.35), // drag/scoot offset, springs home
    offY: spring(0, 140, 0.35),
    size: spring(1, 120, 0.45), // internal scale — absorbs px size changes
    trem: spring(0, 200, 1, false),
    surge: spring(0, 90, 1, false),
    ...face,
    tents,
    T,
    // While the body inflates, arms hold their on-screen size so it visibly
    // grows into them
    armLock: null as { len: number; thick: number; vis: number } | null,
    eyeLock: false, // a move owns the eyes (no cursor, no blinks)
    dragging: false,

    step,
    compute,

    attach(e: RigEls, screen: (p: Pt) => Pt | null) {
      els = e
      toScreen = screen
    },
    start() {
      if (raf) return
      last = performance.now()
      nextBlink = last + 2500
      nextIdleLook = last + 3000
      raf = requestAnimationFrame(frame)
    },
    stop() {
      cancelAnimationFrame(raf)
      raf = 0
    },
    dispose() {
      rig.stop()
      clearMoves()
      fxTimers.forEach(clearTimeout)
      els = null
    },

    // ── input ────────────────────────────────────────────────────────────────
    setPointer(x: number, y: number) {
      pointer = { x, y, at: performance.now() }
    },
    // Someone clicked elsewhere: blink-pop
    startle() {
      if (rig.eyeLock) return
      face.eyeOpen.t = 0.06
      fx(
        70,
        ifFree(() => (face.eyeOpen.t = 1.12))
      )
      fx(
        240,
        ifFree(() => (face.eyeOpen.t = 1))
      )
    },
    // Touch screens have no cursor to follow — glance at the tap instead
    glance(x: number, y: number) {
      if (rig.eyeLock || !toScreen) return
      const e = toScreen({ x: 120, y: 105 })
      if (!e) return
      look(clamp((x - e.x) / (innerWidth / 2), -1, 1) * 7, clamp((y - e.y) / (innerHeight / 2), -1, 1) * 4)
      glanceUntil = performance.now() + 900
      fx(
        900,
        ifFree(() => look(0, 0))
      )
    },
    // His costume's face holds his eyes closer (face.ts EyeFit)
    setEyeFit(fit: EyeFit) {
      eyeFit = fit
    },
    // The SVG's CSS size changed. Counter-scale so he looks the same this
    // instant, then spring to the new size — he inflates/deflates into it
    setPx(next: number) {
      if (pxSet && next !== px) {
        const grow = next > px
        rig.size.k = grow ? 120 : 200
        rig.size.z = grow ? 0.45 : 0.5
        rig.size.x *= px / next
        rig.size.t = 1
      }
      px = next
      pxSet = true
    },
    lockArms() {
      rig.armLock = { len: T.armR.len.x, thick: T.armR.thick.x, vis: rig.size.x * px }
    },
    // Drag: offsets in CSS px from where the drag began
    beginDrag() {
      clearMoves()
      restPose()
      rig.dragging = true
      rig.eyeLock = true
      face.eyeOpen.t = 1.2
      mouth(5, 6)
      dragHist = []
    },
    dragTo(dxPx: number, dyPx: number) {
      const unit = px * rig.size.x
      rig.offX.t = rig.offX.x = dxPx / unit
      rig.offY.t = rig.offY.x = dyPx / unit
      dragHist.push({ x: rig.offX.x, y: rig.offY.x, t: performance.now() })
      if (dragHist.length > 5) dragHist.shift()
    },
    endDrag() {
      // Fling: carry the release velocity into the spring home
      const a = dragHist[0],
        b = dragHist[dragHist.length - 1]
      if (a && b) {
        const dt = Math.max(16, b.t - a.t) / 1000
        rig.offX.v = clamp((b.x - a.x) / dt, -2500, 2500)
        rig.offY.v = clamp((b.y - a.y) / dt, -2500, 2500)
      }
      rig.offX.t = 0
      rig.offY.t = 0
      rig.dragging = false
      face.eyeOpen.t = 1
      mouth(0, 0)
      fx(400, () => (rig.eyeLock = false))
    },

    // ── pose vocabulary ──────────────────────────────────────────────────────
    at(ms: number, fn: () => void) {
      timers.push(setTimeout(fn, ms))
    },
    clearMoves,
    restPose,
    setFront,
    look,
    mouth,
    brows,
    limb(id: TentId, o: Limb) {
      const t = T[id]
      if (o.tone !== undefined) t.tone = o.tone
      if (o.base !== undefined) t.base = rad(o.base)
      if (o.curl !== undefined) t.curl = rad(o.curl)
      if (o.len !== undefined) t.len.t = o.len
      if (o.thick !== undefined) t.thick.t = o.thick
      if (o.bulge !== undefined) t.bulge.t = o.bulge
    },
    kick(id: TentId, { len = 0, thick = 0 }: { len?: number; thick?: number }) {
      T[id].len.v += len
      T[id].thick.v += thick
    },
    ripple(id: TentId, deg: number) {
      T[id].wave.x = rad(deg)
    },
    flail(strength: number) {
      tents.forEach((t, n) => t.av.forEach((_, i) => (t.av[i] += (Math.random() - 0.5) * strength + (n % 2 ? 4 : -4))))
    }
  }

  const springs = [rig.tilt, rig.offX, rig.offY, rig.size, rig.trem, rig.surge, ...Object.values(face), ...tents.flatMap(tentSprings)]

  return rig
}

export type SqyshRig = ReturnType<typeof createRig>

// First paint, identical on server and client
export const REST_FRAME = createRig().compute()
