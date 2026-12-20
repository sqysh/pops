'use client'

import { X } from 'lucide-react'
import type { Problem } from '@/lib/studio/document'

/** What stops the page from going live, each a button that goes to the block to fix. */
export function ProblemsBanner({ problems, onShow, onClose }: { problems: Problem[]; onShow: (blockId: string) => void; onClose: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 border-b border-amber-300 bg-amber-50 px-4 py-2 text-amber-950">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Finish {problems.length === 1 ? 'this' : 'these'} before publishing:</p>
        <ul className="mt-1 grid gap-0.5">
          {problems.map((p, i) => (
            <li key={i}>
              {p.blockId ? (
                <button type="button" onClick={() => onShow(p.blockId!)} className="text-left underline decoration-amber-400 underline-offset-2 hover:decoration-amber-800">
                  {p.message}
                </button>
              ) : (
                p.message
              )}
            </li>
          ))}
        </ul>
      </div>
      <button type="button" onClick={onClose} aria-label="Close" className="grid h-7 w-7 shrink-0 place-items-center rounded hover:bg-amber-100">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
