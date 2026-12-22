import type { Block, PageDocument } from '@/lib/studio/document'
import type { BlockContent } from '@/lib/studio/define'
import type { packages as packagesBlock } from '@/lib/studio/blocks'
import type { Package } from '@/app/(public)/sundays-at-neel/_components/PackageList'

/* The Sundays@Neel page's concerts and packages, drawn as two blocks that can share one section. */

/** The packages a Packages block shows: those typed in with a name, that are on sale. */
export function blockPackages(block: Block): Package[] {
  const items = (block.content as BlockContent<typeof packagesBlock>).items ?? []
  return items
    .filter((p) => p.name.trim() && p.onSale === 'yes')
    .map((p) => ({
      id: p.id,
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      pricingTiers: p.prices.filter((r) => r.label || r.amount).map((r) => ({ label: r.label, price: r.amount })),
      publicUrl: p.link
    }))
}

const neighbour = (doc: PageDocument, block: Block, step: 1 | -1) => {
  const shown = doc.blocks.filter((b) => !b.hidden)
  const i = shown.findIndex((b) => b.id === block.id)
  return i < 0 ? undefined : shown[i + step]
}

/**
 * Packages straight after a concert list in cards join its section, as on the
 * Sundays@Neel page: a rule between the two instead of the space below the
 * concerts. Only while there are packages to show; otherwise the list keeps its space.
 */
function joined(concerts: Block | undefined, packages: Block | undefined) {
  return (
    concerts?.type === 'concerts' &&
    concerts.variant.layout === 'cards' &&
    packages?.type === 'packages' &&
    packages.variant.layout === 'cards' &&
    blockPackages(packages).length > 0
  )
}

export const packagesFollow = (block: Block, doc: PageDocument) => joined(block, neighbour(doc, block, 1))
export const followsConcerts = (block: Block, doc: PageDocument) => joined(neighbour(doc, block, -1), block)
