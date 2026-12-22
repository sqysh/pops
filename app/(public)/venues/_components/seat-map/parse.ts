import type { Seat, SeatMapData, Tier } from './types'

const TIERS: Record<string, Tier> = { g: 'general', p: 'premium', u: 'ultra', w: 'wheelchair' }

/** "33" → 33, "D" → the letter's code, so numbers and letters count the same way */
const value = (n: string) => (/^\d+$/.test(n) ? Number(n) : n.charCodeAt(0))
const label = (v: number, letters: boolean) => (letters ? String.fromCharCode(v) : String(v))

/** The seat numbers a run like "16-2/2" or "D-A" stands for. */
function numbers(from: string, to: string | undefined, step: number) {
  if (to === undefined) return [from]
  const letters = !/^\d+$/.test(from)
  const a = value(from)
  const b = value(to)
  const dir = b >= a ? step : -step
  const out: string[] = []
  for (let v = a; dir > 0 ? v <= b : v >= b; v += dir) out.push(label(v, letters))
  return out
}

/** Every seat on a map, placed, in reading order. Throws on a word it can't read, so a typo shows up at once. */
export function readSeats(map: SeatMapData): Seat[] {
  const seats: Seat[] = []
  map.rows.forEach(({ row, box, x, y, seats: words }, line) => {
    const placed: Seat[] = []
    let at = x
    for (const word of words.split(/\s+/).filter(Boolean)) {
      const gap = word.match(/^_(\d+(?:\.\d+)?)$/)
      const blank = word.match(/^([gpuw])\*(\d+)$/)
      const run = word.match(/^([gpuw])(\d+|[A-Z])(?:-(\d+|[A-Z]))?(?:\/(\d))?$/)
      if (gap) {
        at += Number(gap[1])
      } else if (blank) {
        for (let i = 0; i < Number(blank[2]); i++) placed.push({ row, box, line, number: '', tier: TIERS[blank[1]], x: at++, y })
      } else if (run) {
        for (const number of numbers(run[2], run[3], Number(run[4] ?? 1)))
          placed.push({ row, box, line, number, tier: TIERS[run[1]], x: at++, y })
      } else {
        throw new Error(`Seat map row ${row}: can't read "${word}"`)
      }
    }
    // a curved row dips in the middle, by the same amount whatever its width
    if (map.curve && placed.length > 1) {
      const left = placed[0].x
      const width = placed[placed.length - 1].x - left
      for (const seat of placed) {
        const u = ((seat.x - left) / width) * 2 - 1
        seat.y += map.curve * (1 - u * u)
      }
    }
    seats.push(...placed)
  })
  return seats
}

/** "1, 2, 3, 4" → "1–4"; "1, 3, 5, 7" → "1–7 (odd)"; "D, C, B, A" → "A–D". Runs shorter than three stay as they are. */
export function ranges(seats: string[]) {
  const unique = [...new Set(seats)]
  const letters = unique.some((s) => !/^\d+$/.test(s))
  const nums = unique.map(value)
  nums.sort((a, b) => a - b)
  const parts: string[] = []
  let i = 0
  while (i < nums.length) {
    const step = nums[i + 1] - nums[i]
    let j = i + 1
    if (step === 1 || step === 2) while (j + 1 < nums.length && nums[j + 1] - nums[j] === step) j++
    if (j - i >= 2) {
      const odd = letters || step === 1 ? '' : nums[i] % 2 ? ' (odd)' : ' (even)'
      parts.push(`${label(nums[i], letters)}–${label(nums[j], letters)}${odd}`)
      i = j + 1
    } else {
      parts.push(label(nums[i], letters))
      i++
    }
  }
  return parts.join(', ')
}
