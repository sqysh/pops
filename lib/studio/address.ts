/*
 * The address of a page made in Studio: one level under the site (/summer-gala),
 * lowercase letters, numbers and dashes. It can never take an address the site
 * already uses.
 */

/**
 * Addresses the site's own code uses: every folder under app/(public) and the
 * top-level areas. check:studio fails if a folder is added without being listed here.
 */
export const RESERVED_ADDRESSES = [
  // the public pages
  'about',
  'accessibility',
  'advertise-with-us',
  'auth',
  'board-members',
  'bubbles-bash',
  'camp-application',
  'concerts',
  'contact',
  'donate',
  'login',
  'media',
  'musicians',
  'news',
  'privacy-policy',
  'robyn-bell',
  'sponsorship-opportunities',
  'sqysh',
  'staff',
  'student-performers',
  'student-scholarships',
  'subscribe',
  'sundays-at-neel',
  'venues',
  // the rest of the app
  'admin',
  'api',
  // Studio's old Menus and Site text screens, /admin/studio/menus and /admin/studio/site-text, redirect, so pages with these addresses couldn't be edited
  'menus',
  // Studio's news posts and people, /admin/studio/posts and /admin/studio/people
  'posts',
  'people',
  // Studio's present for the conductor, /admin/studio/present
  'present',
  'site-text',
  // old addresses that redirect elsewhere (next.config.ts)
  'connect-with-us',
  'support',
  'subscriptions',
  'bubble-bash',
  'v2'
] as const

export const MAX_ADDRESS = 60
const PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Whether a page address segment has the right shape (not whether it is free). */
export const isAddress = (segment: string) => segment.length <= MAX_ADDRESS && PATTERN.test(segment)

/** "Summer Gala 2027!" → "summer-gala-2027". Accents are dropped and & becomes "and". */
export function addressFromTitle(title: string) {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_ADDRESS)
    .replace(/-+$/, '')
}

/**
 * Why a new page can't have this address, or null when it can. `taken` holds
 * the addresses and names of every page that already exists; `trashed` those of
 * pages in the Trash, which keep their address until they are deleted for good.
 */
export function addressProblem(segment: string, taken: ReadonlySet<string>, trashed: ReadonlySet<string> = new Set()): string | null {
  if (!segment) return 'Give the page an address.'
  if (segment.length > MAX_ADDRESS) return `Keep the address to ${MAX_ADDRESS} characters or fewer.`
  if (!PATTERN.test(segment)) return 'Use lowercase letters, numbers and single dashes, like summer-gala-2027.'
  if ((RESERVED_ADDRESSES as readonly string[]).includes(segment)) return `/${segment} is already part of the website. Choose another address.`
  if (trashed.has(segment)) return `A page in the Trash uses /${segment}. Restore it or delete it for good, or choose another address.`
  if (taken.has(segment)) return `There’s already a page at /${segment}. Choose another address.`
  return null
}
