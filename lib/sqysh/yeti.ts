import type { Body, Box } from './body'
import type { Attrs, EyeFit, FaceAttrs } from './face'
import { f1 } from './math'

// Sqysh dressed as a yeti, brought over from sqysh.com (lib/sqysh/yeti.ts there):
// the Pops' Sqysh wears it all year. He's the user's own drawing (prototype v13):
// public/images/sqysh-yeti-art.webp, a shaggy white mop with striped cream
// horns, fluffy brows and his frost-blue face, with its eyes and mouth
// painted out. His live eyes go where the drawn ones were (sized and held to
// them, YETI_EYES), and his smile, fangs and boop mouth go over it, so he still blinks,
// looks around and talks.
// The picture is placed in face space (the rest mascot's 240×258 units, eyes
// at 85/155, y 105) and mapped onto his live body each frame, so it squashes
// and stretches with him. His tentacles are the drawing's, so the rig's hide.

export const YETI_ART = { href: '/images/sqysh-yeti-art.webp', x: 0.45, y: 3.2, width: 240.4, height: 216.4 }

// His eyes, held where the drawing's were: its eyes are a touch smaller than
// his, and its brows and fur sit close, so a glance or a turn only nudges them
export const YETI_EYES: EyeFit = { look: 0.35, turn: 0.2, size: 0.93 }

// The drawing's thin smile, and the two little fangs hanging under it
export const YETI_SMILE = 'M102.9,122.6 Q120,134 137.2,122.6'
export const YETI_FANGS = 'M106.8,125.4 L109,132.6 L111,126.4 Z M129,126.4 L131,132.6 L133.2,125.4 Z'
const FANG_Y = 125.8
// how far above his usual mouth the drawing's sits
const MOUTH_UP = 18

// Angry lids: when he scowls (the rig's brows up, which the yeti doesn't
// show), a wedge of skin comes down over the top of each eye, lowest at his
// nose, so his eyes glare in a V. Each in the skin color just above that eye
export const YETI_LID_SKIN = ['#a3d7f7', '#70bbee']
// (the lid's skin, and the edge it comes down to, which gets a dark line)
const lid = (eye: Attrs, inner: 1 | -1, anger: number) => {
  const cx = Number(eye.cx),
    cy = Number(eye.cy),
    rx = Number(eye.rx) + 2.5,
    ry = Number(eye.ry)
  const top = cy - ry - 3
  const outY = cy - ry * (1 - 0.3 * anger),
    inY = outY + rx * 0.75 * anger
  const ox = cx - inner * rx,
    ix = cx + inner * rx
  return {
    skin: `M${f1(ox)},${f1(top)} L${f1(ix)},${f1(top)} L${f1(ix)},${f1(inY)} L${f1(ox)},${f1(outY)}Z`,
    edge: `M${f1(ox)},${f1(outY)} L${f1(ix)},${f1(inY)}`
  }
}

const lids = (features: FaceAttrs, anger: number) => {
  const L = lid(features.eyeL, 1, anger),
    R = lid(features.eyeR, -1, anger)
  const opacity = anger > 0.2 ? 1 : 0 // gone before the slant flattens out
  return {
    yetiLidL: { d: L.skin, opacity },
    yetiLidR: { d: R.skin, opacity },
    yetiScowl: { d: `${L.edge} ${R.edge}`, opacity }
  }
}

export const yetiAttrs = (body: Body, box: Box, features: FaceAttrs) => {
  // Face space onto his live box, the way face.ts places his eyes
  const fxS = (box.maxX - box.minX) / body.restBox.w,
    fyS = (box.maxY - box.minY) / body.restBox.h
  const ox = (box.minX + box.maxX) / 2 - 120 * fxS,
    oy = box.minY - body.restBox.minY * fyS
  const toLive = `translate(${f1(ox)} ${f1(oy)}) scale(${fxS.toFixed(4)} ${fyS.toFixed(4)})`
  // A smile when his mouth's shut; open (moved up to the drawing's mouth),
  // his fangs hang from its top edge, closer together
  const { mouth } = features
  const up = MOUTH_UP * fyS
  const mx = Number(mouth.cx),
    my = Number(mouth.cy) - up,
    mrx = Number(mouth.rx),
    mry = Number(mouth.ry)
  const open = Math.min(1, Math.max(0, mrx / 6))
  const sx = ox + 120 * fxS,
    sy = oy + FANG_Y * fyS
  const anger = Math.min(1, Math.max(0, Number(features.browL.opacity)))
  return {
    yetiArt: { transform: toLive },
    ...lids(features, anger),
    yetiMouth: { transform: `translate(0 ${f1(-up)})` },
    yetiSmile: { transform: toLive, opacity: (1 - open).toFixed(2) },
    yetiFangs: {
      transform: `translate(${f1(sx + (mx - sx) * open)} ${f1(sy + (my - mry + 1 - sy) * open)}) scale(${(fxS * (1 + (Math.min(1, (mrx * 1.5) / 36) - 1) * open)).toFixed(3)} ${fyS.toFixed(3)}) translate(-120 -${FANG_Y})`
    }
  }
}
