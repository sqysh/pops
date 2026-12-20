import { redirect } from 'next/navigation'
import { UserRole } from '@prisma/client'
import prisma from '@/prisma/client'
import { auth } from '@/lib/auth'
import { requireStudioPage } from '@/lib/auth/guards'
import { studioPresentTemplate } from '@/lib/email-templates/studio-present.template'
import { PresentClient } from './PresentClient'

export const metadata = { title: 'A present for you' }

/**
 * Studio's present: a wrapped gift that unwraps into Studio, where Sqysh
 * shows the way. The surprise email links here; signing in first comes back
 * here. Super users also get a bar to preview and send that email.
 */
export default async function PresentPage() {
  const session = await auth()
  if (!session?.user) redirect('/login?next=/admin/studio/present')
  const gate = await requireStudioPage()

  const user = await prisma.user.findUnique({ where: { id: gate.userId }, select: { firstName: true } }).catch(() => null)
  const firstName = user?.firstName?.trim() || gate.name.split(' ')[0]

  const isSuper = gate.role === UserRole.SUPER_USER
  const conductors = isSuper
    ? await prisma.user.findMany({ where: { role: UserRole.CONDUCTOR }, select: { email: true, firstName: true } }).catch(() => [])
    : []

  return (
    <PresentClient
      firstName={firstName}
      sender={
        isSuper
          ? {
              to: conductors.flatMap((c) => (c.email ? [c.email] : [])),
              preview: studioPresentTemplate(conductors[0]?.firstName?.trim() || 'Robyn')
            }
          : null
      }
    />
  )
}
