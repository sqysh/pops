import prisma from '@/prisma/client'
import { SettingsClient } from './SettingsClient'
import { requireStaffPage } from '@/app/lib/auth/guards'

/** Switches for pages that no longer exist. Their rows stay in the database but would do nothing here. */
const RETIRED_SETTINGS = ['subscriptionsLive']

export default async function SettingsPage() {
  await requireStaffPage()

  const siteSettings = await prisma.siteSetting.findMany({ where: { key: { notIn: RETIRED_SETTINGS } } }).catch(() => null)

  return <SettingsClient siteSettings={siteSettings} />
}
