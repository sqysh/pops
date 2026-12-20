/*
 * Scheduled times are shown and typed in the orchestra's time (Eastern), the
 * same on the server and in every browser, so a page drawn on the server
 * matches what the browser draws.
 */

export const SCHEDULE_ZONE = 'America/New_York'

/** A scheduled time as people read it: "Friday, Dec 26 at 7:30 PM". */
export const scheduleWhen = (iso: string) =>
  new Date(iso)
    .toLocaleString('en-US', { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: SCHEDULE_ZONE })
    .replace(/, (\d{1,2}:\d{2})/, ' at $1')

/** The wall-clock parts of a moment in Eastern time. */
function easternParts(ms: number) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: SCHEDULE_ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(ms)
      .map((p) => [p.type, p.value])
  )
  return { y: +parts.year, mo: +parts.month, d: +parts.day, h: +parts.hour, mi: +parts.minute }
}

/** An ISO time as a datetime-local field's value, in Eastern time. */
export function toLocalInput(iso: string | null) {
  if (!iso) return ''
  const { y, mo, d, h, mi } = easternParts(new Date(iso).getTime())
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${y}-${pad(mo)}-${pad(d)}T${pad(h)}:${pad(mi)}`
}

/** A datetime-local field's value, read as Eastern time, as an ISO time; null when it's empty. */
export function fromLocalInput(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value)
  if (!m) return null
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])
  // Eastern's offset from UTC at that moment (it changes with daylight saving), found by comparing the wall clock
  const offset = (ms: number) => {
    const p = easternParts(ms)
    return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) - ms
  }
  const first = wall - offset(wall)
  return new Date(wall - offset(first)).toISOString()
}
