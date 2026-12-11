'use client'

import { useId } from 'react'
import { AlertCircle } from 'lucide-react'
import { useFormWords } from './context'

export function FormToggle({
  label,
  description,
  value,
  onChange,
  disabled,
  error
}: {
  label: string
  description?: string
  value: boolean
  onChange: (val: boolean) => void
  disabled?: boolean
  error?: string | null
}) {
  const words = useFormWords()
  const id = useId()
  const errorId = error ? `${id}-error` : undefined

  return (
    <div className="flex flex-col w-full">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={value}
        aria-invalid={!!error || undefined}
        aria-describedby={errorId}
        disabled={disabled}
        onClick={() => onChange(!value)}
        className={`group flex items-center gap-5 w-full min-h-14 text-left py-4 border-b cursor-pointer transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:border-blaze ${
          error ? 'border-blaze' : 'border-white/20 hover:border-white/40'
        }`}
      >
        <span
          aria-hidden="true"
          className={`relative shrink-0 w-12 h-6 border transition-colors duration-200 ${
            value ? 'bg-blaze border-blaze' : 'bg-transparent border-white/30 group-hover:border-white/50'
          }`}
        >
          <span
            className={`absolute top-0.75 left-0.5 w-4 h-4 transition-transform duration-200 motion-reduce:transition-none ${
              value ? 'translate-x-6 bg-white' : 'translate-x-0 bg-white/60'
            }`}
          />
        </span>

        <span className="flex flex-col gap-1 min-w-0">
          <span className="font-lato text-base 760:text-lg text-white leading-snug">{label}</span>
          {description && <span className="font-lato text-sm text-white/60 leading-relaxed">{description}</span>}
        </span>

        <span
          aria-hidden="true"
          className={`ml-auto shrink-0 font-changa text-sm uppercase tracking-[0.25em] transition-colors duration-200 ${
            value ? 'text-white' : 'text-white/60'
          }`}
        >
          {value ? words.yes : words.no}
        </span>
      </button>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-2 font-changa text-sm uppercase tracking-widest text-blaze-text mt-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
