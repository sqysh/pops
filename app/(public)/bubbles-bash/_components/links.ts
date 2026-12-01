import { publicUrlProblem } from '@/app/lib/page-content/url'

/** The ticket link, or blank when it is missing, malformed or an admin-only link (the buttons then hide). */
export const ticketUrlFrom = (t: (id: string) => string) => {
  const url = t('bash_ticket_url')
  return publicUrlProblem(url) ? '' : url
}
