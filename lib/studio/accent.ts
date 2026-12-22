/*
 * The one color a client may choose per page. Everything that depends on it is
 * worked out here and pushed until it passes contrast against the theme's
 * background: 3:1 for buttons and rules, 4.5:1 for text drawn in the color.
 */

const rgbOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const hexOf = (rgb: number[]) => '#' + rgb.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('')

const luminance = (hex: string) =>
  rgbOf(hex)
    .map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function toHsl([r, g, b]: number[]) {
  ;[r, g, b] = [r / 255, g / 255, b / 255]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}
function fromHsl([h, s, l]: number[]) {
  if (!s) return [l * 255, l * 255, l * 255]
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const channel = (t: number) => {
    t = (t + 1) % 1
    return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p)
  }
  return [channel(h + 1 / 3), channel(h), channel(h - 1 / 3)]
}

export const lighten = (hex: string, amount: number) => {
  const [h, s, l] = toHsl(rgbOf(hex))
  return hexOf(fromHsl([h, s, Math.min(1, Math.max(0, l + amount))]))
}

/** Lighten on dark pages, darken on light ones, until the color reaches the target contrast. */
function reach(hex: string, background: string, target: number) {
  const step = luminance(background) < 0.2 ? 0.02 : -0.02
  let color = hex
  for (let i = 0; i < 50 && contrast(color, background) < target; i++) color = lighten(color, step)
  return color
}

export interface AccentColors {
  /** Fills: buttons, rules, ornaments. */
  accent: string
  /** Text drawn in the color, like small labels and links. */
  text: string
  /** Text on top of an accent fill. */
  ink: string
  /** True when the chosen color had to be moved to stay readable; the editor says so. */
  adjusted: boolean
}

export function accentColors(hex: string, background: string): AccentColors {
  const accent = reach(hex.toLowerCase(), background, 3)
  return {
    accent,
    text: reach(accent, background, 4.5),
    ink: contrast(accent, '#111111') >= contrast(accent, '#ffffff') ? '#111111' : '#ffffff',
    adjusted: accent !== hex.toLowerCase()
  }
}

/* ── Event pages ─────────────────────────────────────── */

/** An event page's colors: the main one, a lighter and a deeper shade for gradients, and the ink for text on top of it. */
export interface EventPalette {
  main: string
  light: string
  deep: string
  ink: string
  /** True when a custom color had to be moved to stay readable. */
  adjusted: boolean
}

/**
 * The colors an event page can wear, each tuned by hand: the main color reads
 * at 4.5:1 on the event background, so it works for small labels as well as
 * buttons. Gold is Bubbles Bash's and every event page's color until one is chosen.
 */
export const EVENT_COLORS = [
  { key: 'gold', label: 'Gold', main: '#d4af37', light: '#f4d03f', deep: '#c9a961' },
  { key: 'champagne', label: 'Champagne', main: '#e6d3a3', light: '#f6ead0', deep: '#c8b27c' },
  { key: 'silver', label: 'Silver', main: '#c3c8d1', light: '#eceef2', deep: '#9ea5b1' },
  { key: 'rose', label: 'Rose gold', main: '#e5a796', light: '#f5d2c7', deep: '#c4806e' },
  { key: 'ruby', label: 'Ruby', main: '#f0506e', light: '#ff8fa3', deep: '#c93353' },
  { key: 'emerald', label: 'Emerald', main: '#34c98a', light: '#86e8bd', deep: '#21a06b' },
  { key: 'sapphire', label: 'Sapphire', main: '#5b8cff', light: '#9ebbff', deep: '#3d68d6' },
  { key: 'amethyst', label: 'Amethyst', main: '#b085f5', light: '#d6c0ff', deep: '#8a5fd0' }
] as const

/** The event background colors are checked against (the gala theme's). */
export const EVENT_BACKGROUND = '#040608'

/** Buttons are filled with the main and light shades and lettered in this near-black. */
const INK = '#111111'

/**
 * The palette for a page's stored color: a preset's own shades, or for any
 * other color, shades worked out from it after it is lightened until it reads
 * at 4.5:1 on the background and under button lettering. No color means Gold.
 */
export function eventPalette(color: string | null): EventPalette {
  const hex = (color ?? EVENT_COLORS[0].main).toLowerCase()
  const preset = EVENT_COLORS.find((c) => c.main === hex)
  if (preset) return { main: preset.main, light: preset.light, deep: preset.deep, ink: INK, adjusted: false }
  let main = reach(hex, EVENT_BACKGROUND, 4.5)
  for (let i = 0; i < 50 && contrast(INK, main) < 4.5; i++) main = lighten(main, 0.02)
  // the deep shade only colors large headings and glows, which need 3:1
  let deep = lighten(main, -0.12)
  for (let i = 0; i < 50 && contrast(deep, EVENT_BACKGROUND) < 3; i++) deep = lighten(deep, 0.02)
  return { main, light: lighten(main, 0.15), deep, ink: INK, adjusted: main !== hex }
}
