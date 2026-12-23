import type { UserRole } from '@prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { getRequestContext } from '@/lib/utils/parseUserAgent'
import { ACTIVITY, type Actor } from '@/lib/constants/activity.constants'

/** The staff member a guard let through. */
export const staffActor = (gate: { name: string; email: string | null; role: UserRole }): Actor => ({
  name: gate.name,
  email: gate.email,
  role: gate.role
})

/** A visitor, named by what they typed into a form. */
export const visitorActor = (name: string | null | undefined, email?: string | null): Actor => ({
  name: name?.trim() || 'A visitor',
  email: email ?? null,
  role: 'VISITOR'
})

/**
 * Records something a person did, for the super user's Activity list. It is an info log like any other, so it also
 * shows in Logs; `kind: 'activity'` is what the Activity list looks for.
 *
 * @param action a stable key to filter by, like `page.publish`
 * @param summary what they did, read after their name: `published /about`
 */
export async function logActivity(actor: Actor, action: string, summary: string, details: Record<string, unknown> = {}) {
  const request = await getRequestContext().catch(() => null)
  await createLog('info', `${actor.name} ${summary}`, { ...details, kind: ACTIVITY, action, summary, actor, request }).catch(
    () => null
  )
}
