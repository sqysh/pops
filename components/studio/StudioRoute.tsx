import { notFound } from 'next/navigation'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from './StudioPage'

/** One of the site's pages as published in Studio (its draft, to an admin previewing it); "page not found" while it isn't published. */
export async function StudioRoute({ slug }: { slug: string }) {
  const studio = await getStudioDocument(slug)
  if (!studio) notFound()
  return <StudioPage doc={studio.doc} slug={slug} preview={studio.preview} live={await getLiveData(studio.doc)} />
}
