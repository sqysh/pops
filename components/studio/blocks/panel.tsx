import type { ReactNode } from 'react'
import { SectionLabel } from '@/app/(public)/_components/SectionLabel'
import type { Block } from '@/lib/studio/document'

/*
 * The regular pages' information panels, as on the advertising and
 * sponsorship pages: black panels, each under a small red label, that sit
 * together on hairlines. StudioPage joins a run of panel blocks into one
 * framed column (see PanelColumn); each renderer draws only its panel.
 */

/** Blocks drawn as panels on the regular pages, by type and the layout options that make them one. */
export function isPanel(block: Block) {
  switch (block.type) {
    case 'features':
    case 'stats':
    case 'rates':
      return true
    case 'cta':
      return block.variant.style === 'card'
    case 'tiers':
      return block.variant.style === 'cards'
    case 'contact':
      return block.variant.layout === 'columns'
    default:
      return false
  }
}

/** One panel: the label, then what it holds. `labelGap` and `padding` follow the page each panel was built from. */
export function Panel({
  label,
  labelId,
  labelGap,
  padding = 'p-5 990:p-10',
  className = '',
  children
}: {
  label: string
  labelId: string
  labelGap?: string
  padding?: string
  className?: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={label ? labelId : undefined} className={`bg-black ${padding} ${className}`}>
      {label && (
        <SectionLabel id={labelId} className={labelGap}>
          {label}
        </SectionLabel>
      )}
      {children}
    </section>
  )
}

const SPAN = { full: '990:col-span-12', wide: '990:col-span-8', narrow: '990:col-span-4' } as const

/**
 * A run of panel blocks as one framed column on hairlines. Two thirds and one
 * third side by side share a row; a part width with no partner beside it
 * takes the full width, so the frame never has a gap.
 */
export function PanelColumn({ blocks, render }: { blocks: Block[]; render: (block: Block) => ReactNode }) {
  const widths = blocks.map((b) => (b.variant.width === 'wide' || b.variant.width === 'narrow' ? b.variant.width : 'full'))
  // left to right: a part width shares a row with the next block when that is the other part width
  const spans: string[] = []
  for (let i = 0; i < widths.length; i++) {
    const [w, next] = [widths[i], widths[i + 1]]
    if (w !== 'full' && next && next !== 'full' && next !== w) {
      spans.push(SPAN[w], SPAN[next])
      i++
    } else spans.push(SPAN.full)
  }

  return (
    <div className="px-4 990:px-12 xl:px-4">
      <div className="relative z-10 py-20 990:py-32">
        <div className="max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 1590:max-w-7xl mx-auto grid grid-cols-1 990:grid-cols-12 gap-px bg-white/10">
          {blocks.map((b, i) => (
            <div key={b.id} className={spans[i]}>
              {render(b)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
