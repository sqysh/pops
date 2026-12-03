import { publicUrlProblem } from '@/app/lib/page-content/url'

/** A link field's value, or blank when it is missing, malformed or an admin-only link (whatever uses it then hides). */
const publicUrlFrom = (t: (id: string) => string, id: string) => {
  const url = t(id)
  return publicUrlProblem(url) ? '' : url
}

/** The ticket link (the ticket buttons hide while it is blank). */
export const ticketUrlFrom = (t: (id: string) => string) => publicUrlFrom(t, 'bash_ticket_url')

/** Where the sponsorship and underwriting boxes go (they are not clickable while it is blank). */
export const supportUrlFrom = (t: (id: string) => string) => publicUrlFrom(t, 'bash_support_url')
