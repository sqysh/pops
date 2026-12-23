import type { Log, Prisma } from '@prisma/client'
import type { Tone } from '@/app/(authenticated)/admin/_components/tones'
import { ACTIVITY, type Actor } from '@/lib/constants/activity.constants'

/* Reading the activity logActivity writes into the Log table. */

/** The logs that record something a person did. */
export const ACTIVITY_WHERE: Prisma.LogWhereInput = { metadata: { path: ['kind'], equals: ACTIVITY } }

export interface ActivityEntry {
  id: string
  at: Date
  actor: Actor
  action: string
  summary: string
  request: { ip?: string | null; device?: string | null; browser?: string | null; os?: string | null } | null
  /** Whatever else the action recorded, like the page or the person it touched. */
  details: Record<string, unknown>
}

export function toActivity(log: Log): ActivityEntry {
  const { kind: _kind, action, summary, actor, request, ...details } = (log.metadata ?? {}) as Record<string, unknown>
  return {
    id: log.id,
    at: log.createdAt,
    actor: (actor as Actor) ?? { name: 'Unknown', email: null, role: 'VISITOR' },
    action: String(action ?? ''),
    summary: String(summary ?? log.message),
    request: (request as ActivityEntry['request']) ?? null,
    details
  }
}

export const WHO: Record<Actor['role'], { label: string; tone: Tone }> = {
  SUPER_USER: { label: 'Super user', tone: 'orange' },
  CONDUCTOR: { label: 'Conductor', tone: 'sky' },
  ADMIN: { label: 'Admin', tone: 'emerald' },
  VISITOR: { label: 'Visitor', tone: 'neutral' }
}

export const whoOf = (role: string) => WHO[role as Actor['role']] ?? { label: role, tone: 'neutral' as Tone }
