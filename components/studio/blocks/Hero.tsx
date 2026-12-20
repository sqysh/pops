'use client'

import { HomeHero } from '@/app/(public)/(home)/_components/HomeHero'
import type { BlockContent } from '@/lib/studio/define'
import type { hero } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof hero>

/** The home page's opening: the orchestra on film behind the logo, the heading, a red line and a button. */
export function Hero({ block }: BlockProps) {
  const c = block.content as Content
  return <HomeHero text={{ heading: c.heading, subheading: c.subheading, button: { label: c.primary.label, href: c.primary.href } }} />
}
