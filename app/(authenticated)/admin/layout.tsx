import { redirect } from 'next/navigation'
import AdminLayoutClient from './AdminLayoutClient'
import { auth } from '@/lib/auth'
import { requireStaffPage } from '@/lib/auth/guards'
import { NO_INDEX } from '@/lib/config/seo'

export const metadata = NO_INDEX

export default async function AdminLayoutPage({ children }: { children: React.ReactNode }) {
  // confirms the account still exists and still has a staff role, not just that a sign-in is on file
  const gate = await requireStaffPage()

  const session = await auth()
  if (!session?.user) redirect('/login')

  // the role as the database has it now (a sign-in keeps the role it started with), so the menu matches what the guards allow
  return <AdminLayoutClient user={{ ...session.user, role: gate.role }}>{children}</AdminLayoutClient>
}
