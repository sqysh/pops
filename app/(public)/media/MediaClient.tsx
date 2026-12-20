'use client'

import { MediaVideoPlayer } from '@/app/(public)/media/_components/MediaVideoPlayer'
import { MediaGallery } from '@/app/(public)/media/_components/MediaGallery'
import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/media'

export const MediaClient = ({
  photoGalleryImages,
  content
}: {
  photoGalleryImages: { id: string; imageUrl: string; imageFilename?: string | null }[]
  content: unknown
}) => {
  const { t } = pageCopy(content, pageContent)

  return (
    <main id="main-content">
      <CompactPageHero
        homeLabel={t('media_hero_home_crumb')}
        breadcrumbLabel={t('media_sr_breadcrumb')}
        eyebrow={t('media_hero_overline')}
        breadcrumb={t('media_hero_breadcrumb')}
        heading={t('media_hero_heading')}
        description={t('media_hero_description')}
      />

      <div className="relative">
        <MediaGallery photoGalleryImages={photoGalleryImages} content={content} />

        {/* ── Video player ── */}
        <div className="bg-black">
          <MediaVideoPlayer content={content} />
        </div>
      </div>
    </main>
  )
}
