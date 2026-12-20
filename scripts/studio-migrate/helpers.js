import { newBlock, newId } from '../../lib/studio/document.ts'

/* Shared by the page migrations: reading dates, times and counts out of stored wording, and building blocks. */

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

/** "Saturday, January 30, 2027" → "2027-01-30" */
export function parseDate(text) {
  const m = /(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s+(\d{4})/i.exec(text)
  if (!m) return ''
  return `${m[3]}-${String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, '0')}-${m[2].padStart(2, '0')}`
}

/** "5:00 – 8:00 p.m." → { start: "17:00", end: "20:00" }; one meridiem covers both times when only the end has it. */
export function parseTimes(text) {
  const m = /(\d{1,2}):(\d{2})\s*([ap])?\.?m?\.?\s*[–-]\s*(\d{1,2}):(\d{2})\s*([ap])\.?m\.?/i.exec(text)
  if (!m) return { start: '', end: '' }
  const to24 = (h, half) => String((+h % 12) + (half.toLowerCase() === 'p' ? 12 : 0)).padStart(2, '0')
  return { start: `${to24(m[1], m[3] || m[6])}:${m[2]}`, end: `${to24(m[4], m[6])}:${m[5]}` }
}

const NUMBER_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

/** "Exclusive opportunity — one available" → "1", "Two sponsorship opportunities" → "2"; no number → "none" (no limit). */
export function parseLimit(text) {
  const t = (text || '').toLowerCase()
  const digit = /\b(\d{1,2})\b/.exec(t)
  if (digit && +digit[1] >= 1 && +digit[1] <= 10) return digit[1]
  const word = NUMBER_WORDS.findIndex((w) => new RegExp(`\\b${w}\\b`).test(t))
  if (word >= 0) return String(word + 1)
  return /exclusive/.test(t) ? '1' : 'none'
}

/** "Generously Sponsored by Amy Schachter" → the wording once for the block, the name per level. */
export function splitCredits(credits) {
  const filled = credits.filter(Boolean)
  const match = (c) => /^(generously sponsored by)\s+(.+)$/i.exec(c)
  if (!filled.length || !filled.every(match)) return { prefix: 'Generously sponsored by', names: credits }
  return { prefix: match(filled[0])[1], names: credits.map((c) => (c ? match(c)[2] : '')) }
}

export const block = (type, variant, content, extra = {}) => {
  const b = newBlock(type, variant)
  Object.assign(b.content, content)
  return Object.assign(b, extra)
}
export const item = (fields) => ({ id: newId(), ...fields })
export const link = (label, href) => ({ label, href })

/* Rich text, for pages whose wording is several fields: a paragraph, a subheading, a bulleted list. */
const runs = (value) => (typeof value === 'string' ? [{ text: value }] : value)
export const p = (value) => ({ type: 'p', runs: runs(value) })
export const h3 = (text) => ({ type: 'h3', runs: [{ text }] })
export const ul = (items) => ({ type: 'ul', items: items.filter((i) => (typeof i === 'string' ? i.trim() : i.length)).map(runs) })

/** A paragraph's runs from wording with {name} markers, each marker swapped for its run (a link, say), as the old pages did. */
export function runsWith(text, parts) {
  return text
    .split(/(\{\w+\})/)
    .filter(Boolean)
    .map((part) => parts[/^\{(\w+)\}$/.exec(part)?.[1]] ?? { text: part })
}
