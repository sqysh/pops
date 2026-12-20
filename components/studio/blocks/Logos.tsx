'use client'

import { SponsorsBlock } from '@/app/(public)/(home)/_components/SponsorsBlock'
import type { BlockContent } from '@/lib/studio/define'
import type { logos } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof logos>

/** Active sponsors from the admin's Sponsors page, as the home page shows them: two lanes of logos sliding past. */
export function Logos({ block, live }: BlockProps) {
  const c = block.content as Content
  return (
    <SponsorsBlock
      sponsors={live?.sponsors ?? []}
      text={{ id: `${block.id}-heading`, eyebrow: c.eyebrow, heading: c.heading, subheading: c.intro }}
    />
  )
}
