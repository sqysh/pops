import { CueBoxEvent, CueBoxEventInstance } from '@/app/types/cuebox.types'

export type ConcertRow = ReturnType<typeof buildRows>['rows'][number]

/**
 * Each concert with its performances in date order, which are past, on the
 * website and bookable, and anything that needs fixing in CueBox. `now` is
 * null on the server, where nothing is treated as past.
 */
export function buildRows(concerts: CueBoxEvent[], instances: CueBoxEventInstance[], now: number | null) {
  const instancesByEvent = instances.reduce<Record<string, CueBoxEventInstance[]>>((acc, inst) => {
    if (!acc[inst.eventId]) acc[inst.eventId] = []
    acc[inst.eventId].push(inst)
    return acc
  }, {})

  Object.values(instancesByEvent).forEach((list) =>
    list.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
  )

  const rows = concerts.map((concert) => {
    const showtimes = (instancesByEvent[concert.id] ?? []).map((inst) => {
      // A patron sees a performance only when the concert AND the performance
      // are both visible. Either flag on its own tells you nothing useful.
      const onSite = concert.isVisibleOnline && inst.isVisibleOnline
      const bookable = onSite && (inst.status === 'ON_SALE' || inst.status === 'PRESALE')
      const past = now !== null && new Date(inst.startsAt).getTime() < now
      return { ...inst, onSite, bookable, past }
    })

    const upcoming = showtimes.filter((inst) => !inst.past)
    const bookable = upcoming.filter((inst) => inst.bookable)

    const problems: string[] = []
    if (showtimes.length === 0) {
      problems.push('No performances scheduled in CueBox')
    } else if (concert.isVisibleOnline && upcoming.length > 0 && bookable.length === 0) {
      problems.push('Showing on the website, but no upcoming performance can be booked')
    }

    return { concert, showtimes, upcoming, problems }
  })

  const problems = rows.flatMap(({ concert, problems }) => problems.map((text) => ({ name: concert.name, id: concert.id, text })))

  const publicConcerts = rows.filter((row) => row.concert.isVisibleOnline).length
  const draftConcerts = rows.length - publicConcerts
  const upcomingCount = rows.reduce((total, row) => total + row.upcoming.length, 0)

  const nextUp = rows
    .flatMap((row) => row.showtimes.filter((inst) => inst.bookable && !inst.past).map((inst) => ({ inst, row })))
    .sort((a, b) => new Date(a.inst.startsAt).getTime() - new Date(b.inst.startsAt).getTime())[0]

  return { rows, problems, publicConcerts, draftConcerts, upcomingCount, nextUp }
}
