'use client'

import { PackageList } from '@/app/(public)/sundays-at-neel/_components/PackageList'
import type { BlockContent } from '@/lib/studio/define'
import type { packages } from '@/lib/studio/blocks'
import { ContactLinks } from '../ContactLinks'
import type { BlockProps } from '../types'
import { blockPackages, followsConcerts } from './series'

type Content = BlockContent<typeof packages>

const LINK =
  'text-sunburst underline underline-offset-2 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunburst rounded-sm'

/** Packages from Subscriptions that are on sale and visible, as the Sundays@Neel page shows them. Nothing shows while there are none. */
export function Packages({ block, doc, live }: BlockProps) {
  const c = block.content as Content
  const shown = blockPackages(block, live)
  if (!shown.length) return null

  const joined = followsConcerts(block, doc, live)
  const list = (
    <PackageList
      packages={shown}
      headingId={`${block.id}-heading`}
      heading={c.heading}
      intro={c.intro}
      button={c.buttonLabel}
      help={c.help ? <ContactLinks text={c.help} className={LINK} /> : undefined}
      shortNames={c.which !== 'all'}
    />
  )

  return (
    <div className="px-4 760:px-6 990:px-12">
      <div className={`relative z-10 max-w-5xl mx-auto ${joined ? 'pb-16 760:pb-20 990:pb-28' : 'py-16 760:py-20 990:py-28'}`}>
        {/* after the concerts it continues their section, under a rule */}
        {joined ? <div className="mt-20 760:mt-24 pt-14 760:pt-16 border-t border-white/10">{list}</div> : list}
      </div>
    </div>
  )
}
