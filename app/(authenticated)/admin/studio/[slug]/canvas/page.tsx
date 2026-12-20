import { notFound } from 'next/navigation'
import RootLayoutClient from '@/app/RootLayoutClient'
import { getLayoutData } from '@/lib/actions/getLayoutData'
import { requireStudioPage } from '@/lib/auth/guards'
import { StudioCanvasClient } from './StudioCanvasClient'
import prisma from '@/prisma/client'
import { getLiveData } from '@/lib/actions/page/getLiveData'

/**
 * The page as the Studio editor draws it, inside the site's own header and
 * footer. Loaded in the editor's iframe; the document arrives from the editor.
 */
export default async function StudioCanvasPage(props: { params: Promise<{ slug: string }> }) {
  await requireStudioPage()
  const { slug } = await props.params

  const [page, layoutData, live] = await Promise.all([
    prisma.page.findUnique({ where: { slug }, select: { id: true } }).catch(() => null),
    getLayoutData().catch(() => ({ footerData: null })),
    // any live block can be added in the editor, so it has everything to hand
    getLiveData(null, true)
  ])
  if (!page) notFound()

  return (
    <RootLayoutClient
      footerData={layoutData.footerData}
      // every Studio page gets the site header and footer, so the canvas does too
      studioPaths={[`/admin/studio/${slug}/canvas`]}
      editing
    >
      <StudioCanvasClient slug={slug} live={live} />
    </RootLayoutClient>
  )
}
