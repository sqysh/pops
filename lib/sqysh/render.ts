import type { Attrs, FaceAttrs } from './face'
import { f1 } from './math'
import { TENT_IDS, type TentId } from './tentacle'

// ─── Render ───────────────────────────────────────────────────────────────────
// The rig computes a Frame of attribute values; this writes it into the SVG
// SqyshMascot rendered (its first paint is REST_FRAME, so they line up).

export type Frame = FaceAttrs & {
  char: string // transform
  face: string // transform
  body: string
  tents: Record<TentId, string>
  glow: Attrs
  skirtY: number
  // the yeti costume (yeti.ts)
  yetiArt: Attrs
  yetiLidL: Attrs
  yetiLidR: Attrs
  yetiScowl: Attrs
  yetiMouth: Attrs
  yetiSmile: Attrs
  yetiFangs: Attrs
}

export type RigEls = {
  char: SVGGElement
  face: SVGGElement
  body: SVGPathElement
  tents: Record<TentId, SVGPathElement>
  eyeL: SVGEllipseElement
  eyeR: SVGEllipseElement
  hlL: SVGEllipseElement
  hlR: SVGEllipseElement
  browL: SVGPathElement
  browR: SVGPathElement
  mouth: SVGEllipseElement
  glow: SVGEllipseElement
  skirtOver: SVGPathElement
  skirtRect: SVGRectElement
  liftFilter: string // url(#…) for a tentacle crossing in front
  yetiArt: SVGImageElement
  yetiLidL: SVGPathElement
  yetiLidR: SVGPathElement
  yetiScowl: SVGPathElement
  yetiMouth: SVGGElement
  yetiSmile: SVGPathElement
  yetiFangs: SVGPathElement
}

const set = (node: Element, attrs: Attrs) => {
  for (const k in attrs) node.setAttribute(k, String(attrs[k]))
}

// anyFront: a tentacle is crossing in front, so keep the skirt band in step
export const applyFrame = (els: RigEls, fr: Frame, anyFront: boolean) => {
  els.char.setAttribute('transform', fr.char)
  els.face.setAttribute('transform', fr.face)
  els.body.setAttribute('d', fr.body)
  for (const id of TENT_IDS) els.tents[id].setAttribute('d', fr.tents[id])
  set(els.eyeL, fr.eyeL)
  set(els.eyeR, fr.eyeR)
  set(els.hlL, fr.hlL)
  set(els.hlR, fr.hlR)
  set(els.browL, fr.browL)
  set(els.browR, fr.browR)
  set(els.mouth, fr.mouth)
  set(els.glow, fr.glow)
  set(els.yetiArt, fr.yetiArt)
  set(els.yetiLidL, fr.yetiLidL)
  set(els.yetiLidR, fr.yetiLidR)
  set(els.yetiScowl, fr.yetiScowl)
  set(els.yetiMouth, fr.yetiMouth)
  set(els.yetiSmile, fr.yetiSmile)
  set(els.yetiFangs, fr.yetiFangs)
  if (anyFront) {
    els.skirtOver.setAttribute('d', fr.body)
    els.skirtRect.setAttribute('y', f1(fr.skirtY))
  }
}

// A tentacle sweeping across him is drawn over the body (under the face),
// emerging from under a redrawn skirt band, with a little lift
export const placeTentacle = (els: RigEls, id: TentId, front: boolean, anyFront: boolean) => {
  const node = els.tents[id]
  els.char.insertBefore(node, front ? els.skirtOver : els.body)
  if (front) node.setAttribute('filter', els.liftFilter)
  else node.removeAttribute('filter')
  els.skirtOver.setAttribute('display', anyFront ? 'inline' : 'none')
}
