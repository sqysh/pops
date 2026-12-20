/*
 * Dates and times as the site writes them: "Saturday, January 30, 2027" and
 * "5:00 – 8:00 p.m." (AP style). Studio stores dates as YYYY-MM-DD and times
 * as 24-hour HH:MM, and formats them only when drawing the page.
 */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** A calendar date with no time zone, so it never shifts a day for visitors elsewhere. */
function dateParts(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
  if (!m) return null
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate(), weekday: d.getUTCDay() }
}

/** "Saturday, January 30, 2027", or blank for a missing or malformed date. */
export function longDate(iso: string) {
  const p = dateParts(iso)
  return p ? `${DAYS[p.weekday]}, ${MONTHS[p.month]} ${p.day}, ${p.year}` : ''
}

const clock = (time: string) => {
  const m = /^(\d{2}):(\d{2})$/.exec(time || '')
  if (!m) return null
  const h = +m[1]
  return { text: `${h % 12 || 12}:${m[2]}`, half: h < 12 ? 'a.m.' : 'p.m.' }
}

/** "7:30 p.m." */
export function clockTime(time: string) {
  const c = clock(time)
  return c ? `${c.text} ${c.half}` : ''
}

/** "5:00 – 8:00 p.m.", or "11:30 a.m. – 1:00 p.m." when the range crosses noon. Just the start when there is no end, or the end is the start. */
export function timeRange(start: string, end?: string) {
  const a = clock(start)
  const b = clock(end || '')
  if (!a) return ''
  if (!b || (a.text === b.text && a.half === b.half)) return `${a.text} ${a.half}`
  return a.half === b.half ? `${a.text} – ${b.text} ${b.half}` : `${a.text} ${a.half} – ${b.text} ${b.half}`
}
