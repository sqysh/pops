'use client'

import { MediaGallery } from '@/app/(public)/media/_components/MediaGallery'
import type { BlockContent } from '@/lib/studio/define'
import type { photoGrid } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof photoGrid>

/** Photos from the admin's Media gallery (or typed in), as the media page shows them: square tiles that open an enlarged view. */
export function PhotoGrid({ block, live }: BlockProps) {
  const c = block.content as Content
  const photos =
    block.variant.source === 'typed'
      ? c.photos.filter((p) => p.image.src).map((p) => ({ id: p.id, imageUrl: p.image.src, imageFilename: p.caption || p.image.alt || null }))
      : (live?.gallery ?? [])

  return (
    <div className="relative">
      <MediaGallery photoGalleryImages={photos} heading={c.heading || undefined} />
      {c.intro && <p className="bg-black px-4 990:px-12 xl:px-4 py-4 font-lato text-sm text-white/70">{c.intro}</p>}
    </div>
  )
}
