import { getPhotoGalleryImages } from '@/app/lib/actions/photo-gallery-image/getPhotoGalleryImages'
import { getPage } from '@/app/lib/actions/page/getPage'
import { MediaClient } from './MediaClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Media',
  description: 'Watch and listen to The Pops Orchestra of Bradenton and Sarasota.',
  path: '/media'
})

export default async function MediaPage() {
  const [photoGalleryImages, page] = await Promise.all([getPhotoGalleryImages(), getPage('media')])
  return <MediaClient photoGalleryImages={photoGalleryImages} content={page?.content} />
}
