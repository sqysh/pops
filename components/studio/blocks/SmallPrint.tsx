import type { BlockContent } from '@/lib/studio/define'
import type { smallPrint } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof smallPrint>

/** Legal notices set small at the foot of the page. */
export function SmallPrint({ block }: BlockProps) {
  const c = block.content as Content
  if (!c.text.trim()) return null
  return (
    <section className="border-t border-border-dark/40 px-6 py-6">
      <p className="text-sm font-mono text-muted-dark leading-relaxed max-w-4xl mx-auto uppercase tracking-wider whitespace-pre-line">{c.text}</p>
    </section>
  )
}
