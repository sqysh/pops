import { UserRole } from '@prisma/client'

/**
 * When Studio opens to the conductor, as a present: the surprise email is
 * scheduled for this moment (Sunday 20 December 2026, 9:00 am Eastern), and
 * Studio appears for them then, not before, so it stays a surprise.
 */
export const CONDUCTOR_STUDIO_FROM = new Date('2026-12-20T09:00:00-05:00')

/**
 * Who can use Studio: super users, and the conductor from CONDUCTOR_STUDIO_FROM.
 * Adding UserRole.ADMIN here opens it to the admins too (the menu entry, the
 * pages and every Studio action follow this list).
 */
export const studioRoles = (now = Date.now()): readonly UserRole[] =>
  now >= CONDUCTOR_STUDIO_FROM.getTime() ? [UserRole.SUPER_USER, UserRole.CONDUCTOR] : [UserRole.SUPER_USER]

export const canUseStudio = (role: string | null | undefined) => studioRoles().some((r) => r === role)

/** Who can write in Studio's Posts and People: everyone who can use Studio, and the admins, who see only those two. */
export const writerRoles = (now = Date.now()): readonly UserRole[] => [...studioRoles(now), UserRole.ADMIN]

export const canWrite = (role: string | null | undefined) => writerRoles().some((r) => r === role)
