// Studio core: loaded by Next, the editor and plain `node`; types and constants only.

import type { CueBoxEvent, CueBoxEventInstance } from '../../types/cuebox.types.ts'

/*
 * What Studio's live blocks read from the admin, as the page hands it to
 * them (see getLiveData): plain values, so it can cross to the browser.
 */

export type TeamGroup = 'STAFF' | 'MUSICIAN' | 'BOARD_MEMBER'

/** Where each team's profile pages are, under the site. */
export const TEAM_FOLDERS: Record<TeamGroup, string> = { STAFF: 'staff', MUSICIAN: 'musicians', BOARD_MEMBER: 'board-members' }

/** Each Form block's form, by the page whose wording (in Studio → Site text) it uses. */
export const FORM_PAGES = { contact: 'contact', newsletter: 'subscribe', camp: 'camp-application' } as const
export type FormKey = keyof typeof FORM_PAGES

export interface LiveMember {
  id: string
  firstName: string
  lastName: string
  position: string | null
  imageUrl: string | null
  videoUrl: string | null
}

export interface LivePhoto {
  id: string
  imageUrl: string
  imageFilename: string | null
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

export interface LivePackage {
  id: string
  name: string
  tagline: string | null
  description: string | null
  pricingTiers: { label: string; price: string }[]
  publicUrl: string
}

export interface LiveVenue {
  id: string
  name: string
  capacity: string
  accessibility: string
  immersiveEnvironment: string
  parking: string
  imageUrl: string
  imageFilename: string
  address: string
  city: string
}

export interface LiveSponsor {
  id: string
  name: string
  filePath: string
  externalLink: string
  level: string
}

export interface LiveTestimonial {
  id: string
  quote: string
  author: string
  title: string
}

export interface LiveEvent {
  id: string
  title: string
  date: string
  location: string
  description: string
}

export interface LiveData {
  /** Published team members of each team a block shows, in their set order. */
  team?: Partial<Record<TeamGroup, LiveMember[]>>
  gallery?: LivePhoto[]
  /** Published news, newest first. */
  news?: LiveArticle[]
  concerts?: LiveConcerts
  /** Packages from Subscriptions that are on sale and visible. */
  packages?: LivePackage[]
  /** The admin's venues, newest first, as the venues page lists them. */
  venues?: LiveVenue[]
  /** Active sponsors, largest gift first. */
  sponsors?: LiveSponsor[]
  /** Published testimonials, in their set order. */
  testimonials?: LiveTestimonial[]
  /** Published events still to come, soonest first. */
  events?: LiveEvent[]
  /** Addresses of the site's pages that aren't live, so links to them can hide. */
  hidden?: string[]
  /** Each form's stored wording (Studio → Site text), for the Form blocks on the page. */
  forms?: Partial<Record<FormKey, unknown>>
}
