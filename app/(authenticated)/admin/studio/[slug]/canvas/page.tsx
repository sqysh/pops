import { notFound } from 'next/navigation'
import RootLayoutClient from '@/app/RootLayoutClient'
import { getLayoutData } from '@/lib/actions/getLayoutData'
import { requireAdminPage } from '@/lib/auth/guards'
import { StudioCanvasClient } from './StudioCanvasClient'
import prisma from '@/prisma/client'

/**
 * The page as the Studio editor draws it, inside the site's own header and
 * footer. Loaded in the editor's iframe; the document arrives from the editor.
 */
export default async function StudioCanvasPage(props: { params: Promise<{ slug: string }> }) {
  await requireAdminPage()
  const { slug } = await props.params

  const [page, layoutData] = await Promise.all([
    prisma.page.findUnique({ where: { slug }, select: { id: true } }).catch(() => null),
    getLayoutData().catch(() => ({
      campApplicationsSetting: null,
      concertsPageLive: null,
      footerData: null,
      bubblesBashTitle: null
    }))
  ])
  if (!page) notFound()

  return (
    <RootLayoutClient
      campApplicationsSetting={layoutData.campApplicationsSetting?.value}
      concertsPageLive={layoutData.concertsPageLive?.value}
      footerData={layoutData.footerData}
      bubblesBashTitle={layoutData.bubblesBashTitle}
      // every Studio page gets the site header and footer, so the canvas does too
      studioPaths={[`/admin/studio/${slug}/canvas`]}
    >
      <StudioCanvasClient slug={slug} />
    </RootLayoutClient>
  )
}
