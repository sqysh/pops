'use client'

import { MediaGallery } from '@/app/(public)/media/_components/MediaGallery'
import type { BlockContent } from '@/lib/studio/define'
import type { photoGrid } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof photoGrid>

/** The photos added to the block, as the media page shows them: square tiles that open an enlarged view. */
export function PhotoGrid({ block }: BlockProps) {
  const c = block.content as Content
  const photos = c.photos.filter((p) => p.image.src).map((p) => ({ id: p.id, imageUrl: p.image.src, imageFilename: p.caption || p.image.alt || null }))

  return (
    <div className="relative">
      <MediaGallery photoGalleryImages={photos} heading={c.heading || undefined} />
      {c.intro && <p className="bg-black px-4 990:px-12 xl:px-4 py-4 font-lato text-sm text-white/70">{c.intro}</p>}
    </div>
  )
}
