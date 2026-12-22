import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import type { BlockContent } from '@/lib/studio/define'
import type { pageHeader } from '@/lib/studio/blocks'
import { contactHref } from '@/lib/studio/links'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof pageHeader>

// as the Sundays@Neel page links its venue's address
const MAP_LINK =
  'text-sunburst underline underline-offset-2 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunburst rounded-sm'

/** The banner at the top of an inner page: the same hero every page on the site uses. */
export function PageHeader({ block }: BlockProps) {
  const c = block.content as Content
  const parent = c.parent.label && c.parent.href ? [{ label: c.parent.label, href: c.parent.href }] : []
  const map = contactHref('address', c.address)
  const address = c.address && map && (
    <a href={map} target="_blank" rel="noopener noreferrer" className={MAP_LINK}>
      {c.address}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
  return (
    <CompactPageHero
      homeLabel="Home"
      breadcrumbLabel="Breadcrumb"
      breadcrumb={[...parent, { label: c.crumb }]}
      eyebrow={c.eyebrow}
      heading={c.heading}
      description={
        address ? (
          <>
            {c.description}
            {c.description && ' '}
            {address}
          </>
        ) : (
          c.description || undefined
        )
      }
      backgroundImage={block.variant.background === 'photo' && c.image.src ? c.image.src : undefined}
    />
  )
}
