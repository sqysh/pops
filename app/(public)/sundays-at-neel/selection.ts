import { isSunday } from '@/app/lib/utils/date.utils'
import { CueBoxEvent, CueBoxEventInstance } from '@/app/types/cuebox.types'

/** The series is every Sunday performance at Neel Performing Arts Center. */
const VENUE_MATCH = 'neel'

/**
 * The performances in the series that a patron may see: the concert and the
 * performance both have to be visible in CueBox. Used by the page and by its
 * search-engine event listings, so the two always agree.
 */
export const sundaysAtNeelInstances = (concerts: CueBoxEvent[], instances: CueBoxEventInstance[]) =>
  instances.filter((inst) => {
    const concert = concerts.find((c) => c.id === inst.eventId)
    return (
      concert?.isVisibleOnline &&
      inst.isVisibleOnline &&
      inst.venue?.name?.toLowerCase().includes(VENUE_MATCH) &&
      isSunday(inst.startsAt)
    )
  })
