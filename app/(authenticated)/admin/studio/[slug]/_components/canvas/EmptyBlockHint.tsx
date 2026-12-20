import { ArrowLeft } from 'lucide-react'

/**
 * Shown in place of a block that has nothing filled in yet, so a new block
 * isn't a blank strip that looks like a place to type. Editor only; clicks
 * pass through to the block, which selects it.
 */
export function EmptyBlockHint({ name, selected }: { name: string; selected: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-4 flex items-center justify-center gap-2 rounded border-2 border-dashed border-sky-400/70 bg-black/60 px-4 text-center font-sans text-sm text-white/90">
      {selected ? (
        <>
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          Fill in this {name} block in the panel on the left.
        </>
      ) : (
        <>Empty {name} block. Click to fill it in.</>
      )}
    </div>
  )
}
