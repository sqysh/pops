'use client'

import { SponsorsBlock } from '@/app/(public)/(home)/_components/SponsorsBlock'
import type { BlockContent } from '@/lib/studio/define'
import type { logos } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof logos>

/** The sponsors typed into the block, in their order, as the home page shows them: two lanes of logos sliding past. */
export function Logos({ block }: BlockProps) {
  const c = block.content as Content
  const sponsors = c.logos
    .filter((s) => s.image.src)
    .map((s) => ({ id: s.id, name: s.image.alt, filePath: s.image.src, externalLink: s.href, level: s.level }))
  return (
    <SponsorsBlock
      sponsors={sponsors}
      text={{ id: `${block.id}-heading`, eyebrow: c.eyebrow, heading: c.heading, subheading: c.intro }}
    />
  )
}
