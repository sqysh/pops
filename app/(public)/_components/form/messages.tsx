'use client'

import { AlertCircle } from 'lucide-react'
import { useFormWords } from './context'

/** A form-wide error, for something that is not tied to one field. */
export function FormError({ error }: { error: string | null }) {
  if (!error) return null

  return (
    <p role="alert" className="flex items-start gap-2 font-lato text-base text-blaze-text">
      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <span className="leading-relaxed">{error}</span>
    </p>
  )
}

export function CharCount({ value, max }: { value: string; max: number }) {
  const words = useFormWords()
  const used = value.length
  const tone = used >= max ? 'text-blaze-text' : used > max * 0.9 ? 'text-sunburst' : 'text-white/60'

  return (
    <div className="flex justify-end mt-2">
      <span aria-live="polite" className={`font-changa text-sm tracking-widest transition-colors ${tone}`}>
        <span className="sr-only">{words.remaining.replace('{count}', String(max - used))} </span>
        {used}/{max}
      </span>
    </div>
  )
}
