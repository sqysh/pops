import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import type { BlockContent } from '@/lib/studio/define'
import type { pageHeader } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof pageHeader>

/** The banner at the top of an inner page: the same hero every page on the site uses. */
export function PageHeader({ block }: BlockProps) {
  const c = block.content as Content
  const parent = c.parent.label && c.parent.href ? [{ label: c.parent.label, href: c.parent.href }] : []
  return (
    <CompactPageHero
      homeLabel="Home"
      breadcrumbLabel="Breadcrumb"
      breadcrumb={[...parent, { label: c.crumb }]}
      eyebrow={c.eyebrow}
      heading={c.heading}
      description={c.description || undefined}
      backgroundImage={block.variant.background === 'photo' && c.image.src ? c.image.src : undefined}
    />
  )
}
