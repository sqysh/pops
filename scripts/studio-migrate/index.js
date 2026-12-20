import { about } from './about.js'
import { accessibility } from './accessibility.js'
import { advertiseWithUs } from './advertise-with-us.js'
import { bubblesBash } from './bubbles-bash.js'
import { concerts } from './concerts.js'
import { donate } from './donate.js'
import { campApplication, contact, subscribe } from './forms.js'
import { home } from './home.js'
import { media } from './media.js'
import { news } from './news.js'
import { privacyPolicy } from './privacy-policy.js'
import { robynBell } from './robyn-bell.js'
import { sponsorshipOpportunities } from './sponsorship-opportunities.js'
import { studentPerformers, studentScholarships } from './students.js'
import { sundaysAtNeel } from './sundays-at-neel.js'
import { boardMembers, musicians, staff } from './team.js'
import { venues } from './venues.js'

/** Each page's migration, by slug. One takes the page's stored wording (and its row) and returns its title, address and draft. */
export const MIGRATIONS = {
  about,
  accessibility,
  'advertise-with-us': advertiseWithUs,
  'board-members': boardMembers,
  'bubbles-bash': bubblesBash,
  'camp-application': campApplication,
  concerts,
  contact,
  donate,
  home,
  media,
  musicians,
  news,
  'privacy-policy': privacyPolicy,
  'robyn-bell': robynBell,
  'sponsorship-opportunities': sponsorshipOpportunities,
  staff,
  'student-performers': studentPerformers,
  'student-scholarships': studentScholarships,
  subscribe,
  'sundays-at-neel': sundaysAtNeel,
  venues
}
