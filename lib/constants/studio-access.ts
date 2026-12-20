import { UserRole } from '@prisma/client'

/**
 * Who can use Studio: super users, and the conductor, who is given it as a
 * present (Studio → present). Adding UserRole.ADMIN here opens it to the
 * admins too (the menu entry, the pages and every Studio action follow this list).
 */
export const STUDIO_ROLES: readonly UserRole[] = [UserRole.SUPER_USER, UserRole.CONDUCTOR]

export const canUseStudio = (role: string | null | undefined) => STUDIO_ROLES.some((r) => r === role)
