import { UserRole } from '@prisma/client'

/**
 * Who can use Studio and Menus. Super users only while Studio is being
 * finished; adding UserRole.ADMIN here opens it to the admins (the menu
 * entries, the pages and every Studio action follow this list).
 */
export const STUDIO_ROLES: readonly UserRole[] = [UserRole.SUPER_USER]

export const canUseStudio = (role: string | null | undefined) => STUDIO_ROLES.some((r) => r === role)
