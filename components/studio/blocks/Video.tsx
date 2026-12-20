'use client'

import { MediaVideoPlayer } from '@/app/(public)/media/_components/MediaVideoPlayer'
import type { BlockContent } from '@/lib/studio/define'
import type { video } from '@/lib/studio/blocks'
import { youtubeId } from '@/lib/studio/links'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof video>

/** YouTube videos as the media page plays them: one player, with the rest in a list beside it. */
export function Video({ block }: BlockProps) {
  const c = block.content as Content
  const videos = c.videos.flatMap((v) => {
    const id = youtubeId(v.url)
    return id ? [{ title: v.title, url: `https://www.youtube.com/embed/${id}` }] : []
  })
  if (!videos.length) return null

  return (
    <div className="bg-black">
      {(c.eyebrow || c.heading || c.intro) && (
        <div className="px-4 990:px-12 xl:px-4 py-4 border-b border-white/10">
          {c.eyebrow && <p className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text">{c.eyebrow}</p>}
          {c.heading && <h2 className="font-changa text-2xl text-white">{c.heading}</h2>}
          {c.intro && <p className="mt-1 font-lato text-sm text-white/70">{c.intro}</p>}
        </div>
      )}
      <MediaVideoPlayer videos={videos} />
    </div>
  )
}
