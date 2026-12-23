import type { UserRole } from '@prisma/client'

/* What the Activity list and logActivity share: the mark on an activity log, and who did it. */

export const ACTIVITY = 'activity'

/** Who did something: a signed-in staff member, or a visitor to the public site. */
export interface Actor {
  name: string
  email: string | null
  role: UserRole | 'VISITOR'
}
