// Studio core: loaded by Next, the editor and plain `node`; types and constants only.

import type { CueBoxEvent, CueBoxEventInstance } from '../../types/cuebox.types.ts'

/*
 * What Studio's live blocks read from the admin, as the page hands it to
 * them (see getLiveData): plain values, so it can cross to the browser.
 */

export type TeamGroup = 'STAFF' | 'MUSICIAN' | 'BOARD_MEMBER'

/** Where each team's profile pages are, under the site. */
export const TEAM_FOLDERS: Record<TeamGroup, string> = { STAFF: 'staff', MUSICIAN: 'musicians', BOARD_MEMBER: 'board-members' }

export interface LiveMember {
  id: string
  firstName: string
  lastName: string
  position: string | null
  imageUrl: string | null
  videoUrl: string | null
}

export interface LiveArticle {
  id: string
  title: string
  excerpt: string | null
  imageUrl: string | null
  createdAt: string
}

/** CueBox's concerts and this year's and next year's performances; `failed` when CueBox couldn't be reached. */
export interface LiveConcerts {
  events: CueBoxEvent[]
  instances: CueBoxEventInstance[]
  failed: boolean
}

export interface LiveData {
  /** Published team members of each team a block shows, in their set order. */
  team?: Partial<Record<TeamGroup, LiveMember[]>>
  /** Published news, newest first. */
  news?: LiveArticle[]
  concerts?: LiveConcerts
  /** Addresses of the site's pages that aren't live, so links to them can hide. */
  hidden?: string[]
  /** Whether Stripe takes real gifts (live) or practice ones (test), for the Give online block; null without Stripe. */
  giving?: 'live' | 'test' | null
}
