import prisma from '@/prisma/client'
import { SettingsClient } from './SettingsClient'
import { requireStaffPage } from '@/lib/auth/guards'
import { BUBBLES_BASH_SETTING_KEY, BUBBLES_BASH_SLUG } from '@/lib/constants/bubbles-bash.constants'

/** Switches for pages that no longer exist. Their rows stay in the database but would do nothing here. */
const RETIRED_SETTINGS = ['subscriptionsLive']

/** Switches Studio takes over: once their page is in Studio, Publish and Take offline there decide whether it shows. */
const STUDIO_SWITCHES = [
  {
    slug: BUBBLES_BASH_SLUG,
    key: BUBBLES_BASH_SETTING_KEY,
    note: 'Bubbles Bash is published from Studio now: use Publish or Take offline in its editor.'
  },
  {
    slug: 'concerts',
    key: 'concertsPageLive',
    note: 'The Concerts page is published from Studio now: use Publish or Take offline in its editor.'
  }
]

export default async function SettingsPage() {
  await requireStaffPage()

  const [siteSettings, pages] = await Promise.all([
    prisma.siteSetting.findMany({ where: { key: { notIn: RETIRED_SETTINGS } } }).catch(() => null),
    prisma.page
      .findMany({ where: { slug: { in: STUDIO_SWITCHES.map((s) => s.slug) } }, select: { slug: true, mode: true } })
      .catch(() => [])
  ])

  // a switch whose page is in Studio would do nothing, so it gives way to a note
  const moved = STUDIO_SWITCHES.filter((s) => pages.some((p) => p.slug === s.slug && p.mode === 'BLOCKS'))
  const shown = siteSettings?.filter((s) => !moved.some((m) => m.key === s.key))

  return <SettingsClient siteSettings={shown} notes={moved.map((m) => m.note)} />
}
