'use client'

import { useId } from 'react'
import { AlertCircle } from 'lucide-react'
import { FieldContext, LABEL, useFormWords } from './context'

/** A labelled form control, with an optional hint above it and its error below. */
export function FormField({
  label,
  htmlFor,
  required,
  hint,
  error,
  children
}: {
  label: string
  htmlFor?: string
  required?: boolean
  /** Shown under the label, before the control. For guidance, not errors. */
  hint?: React.ReactNode
  error?: string | null
  children: React.ReactNode
}) {
  const words = useFormWords()
  const generatedId = useId()
  const id = htmlFor ?? generatedId
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <FieldContext.Provider value={{ id, describedBy, hasError: !!error }}>
      <div className="flex flex-col w-full">
        <label htmlFor={id} className={`${LABEL} mb-2`}>
          {label}
          {required && (
            <>
              <span className="text-blaze-text ml-1" aria-hidden="true">
                *
              </span>
              <span className="sr-only"> {words.required}</span>
            </>
          )}
        </label>

        {hint && (
          <p id={hintId} className="font-lato text-sm text-white/70 mb-2 leading-relaxed">
            {hint}
          </p>
        )}

        {children}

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
    </FieldContext.Provider>
  )
}
