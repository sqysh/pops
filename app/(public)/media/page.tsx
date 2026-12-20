import { getPhotoGalleryImages } from '@/lib/actions/photo-gallery-image/getPhotoGalleryImages'
import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { MediaClient } from './MediaClient'
import { pageMetadata } from '@/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Media',
  description: 'Watch and listen to The Pops Orchestra of Bradenton and Sarasota.',
  path: '/media'
})

export default async function MediaPage() {
  const studio = await getStudioDocument('media')
  if (studio) return <StudioPage doc={studio.doc} slug="media" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const [photoGalleryImages, page] = await Promise.all([getPhotoGalleryImages(), getPage('media')])
  return <MediaClient photoGalleryImages={photoGalleryImages} content={page?.content} />
}
