import type { Block, PageDocument } from '@/lib/studio/document'
import type { LiveData, LivePackage } from '@/lib/studio/live'
import { SUNDAYS_AT_NEEL_PREFIX } from '@/lib/constants/subscription.constants'

/* The Sundays@Neel page's concerts and packages, drawn as two blocks that can share one section. */

/** The packages a Packages block shows. */
export function blockPackages(block: Block, live: LiveData | undefined): LivePackage[] {
  const all = live?.packages ?? []
  return block.content.which === 'all' ? all : all.filter((p) => p.name.startsWith(SUNDAYS_AT_NEEL_PREFIX))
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
function joined(concerts: Block | undefined, packages: Block | undefined, live: LiveData | undefined) {
  return (
    concerts?.type === 'concerts' &&
    concerts.variant.layout === 'cards' &&
    packages?.type === 'packages' &&
    packages.variant.layout === 'cards' &&
    blockPackages(packages, live).length > 0
  )
}

export const packagesFollow = (block: Block, doc: PageDocument, live: LiveData | undefined) =>
  joined(block, neighbour(doc, block, 1), live)
export const followsConcerts = (block: Block, doc: PageDocument, live: LiveData | undefined) =>
  joined(neighbour(doc, block, -1), block, live)
