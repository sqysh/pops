import { notFound } from 'next/navigation'
import prisma from '@/prisma/client'
import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import CampApplicationClient from './CampApplicationClient'
import { pageMetadata } from '@/lib/config/seo'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Camping With The Pops Application',
  description: 'Apply for Camping With The Pops, a music camp for students from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/camp-application'
})

const SLUG = 'camp-application'

export default async function CampApplicationPage() {
  // a Studio preview shows even while applications are closed, so the page can be prepared in advance
  const studio = await getStudioDocument(SLUG)
  if (studio?.preview) return <StudioPage doc={studio.doc} slug={SLUG} preview live={await getLiveData(studio.doc)} />

  const [setting, page] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: 'campApplicationsEnabled' } }).catch(() => null),
    prisma.page.findUnique({ where: { slug: SLUG }, select: { mode: true } }).catch(() => null)
  ])

  // once the page is in Studio, Publish and Take offline decide whether it shows, as for Bubbles Bash; until then, its switch in Settings
  if (page?.mode === 'BLOCKS') {
    if (!studio) notFound()
    return <StudioPage doc={studio.doc} slug={SLUG} preview={false} live={await getLiveData(studio.doc)} />
  }
  if (!setting?.value) notFound()

  const data = await getPage(SLUG)
  return <CampApplicationClient data={data} />
}
