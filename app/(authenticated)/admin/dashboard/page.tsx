import { getDashboardData } from '@/lib/actions/getDashboardData'
import { getMonthlyGiving } from '@/lib/actions/giving/getMonthlyGiving'
import { AdminDashboardClient } from './AdminDashboardClient'
import { requireStaffPage } from '@/lib/auth/guards'

export default async function DashboardPage() {
  const gate = await requireStaffPage()
  // gate.name falls back to the email when the account has no name; Sqysh greets only a real first name
  const firstName = gate.name.includes('@') ? null : gate.name.split(' ')[0] || null

  const [data, giving] = await Promise.all([getDashboardData(), getMonthlyGiving()])

  return <AdminDashboardClient {...data} giving={giving} firstName={firstName} />
}
