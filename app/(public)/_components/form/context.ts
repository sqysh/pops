import { createContext, useContext, useId } from 'react'

/**
 * One definition of a public form control, shared by input, textarea and select
 * so contact and newsletter never drift apart.
 */
export const FIELD =
  'w-full bg-transparent border-b font-lato text-base text-white placeholder:text-white/60 py-3 min-h-12 transition-colors duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed'

export const FIELD_NORMAL = 'border-white/20 hover:border-white/40 focus:border-blaze'
export const FIELD_ERROR = 'border-blaze placeholder:text-blaze-text/70'

export const LABEL = 'font-changa text-sm uppercase tracking-[0.25em] text-white/60'

interface FieldContextValue {
  id: string
  describedBy?: string
  hasError: boolean
}

export const FieldContext = createContext<FieldContextValue | null>(null)

/**
 * The few words the controls themselves say ("(required)", "Yes"/"No", the
 * character count). Each form supplies them from its own page content so they
 * are editable with the rest of the page.
 */
export interface FormWords {
  /** Read after a required field's label by screen readers, e.g. "(required)". */
  required: string
  yes: string
  no: string
  /** Screen reader count for text areas, with {count} filled in. */
  remaining: string
}

const FormWordsContext = createContext<FormWords | null>(null)

export const FormWordsProvider = FormWordsContext.Provider

export const useFormWords = () => {
  const words = useContext(FormWordsContext)
  if (!words) throw new Error('Wrap the form in <FormWordsProvider> so its controls have wording')
  return words
}

export const useField = (ownId?: string) => {
  const ctx = useContext(FieldContext)
  const fallbackId = useId()

  return {
    id: ownId ?? ctx?.id ?? fallbackId,
    describedBy: ctx?.describedBy,
    hasError: ctx?.hasError ?? false
  }
}

export const fieldClass = (hasError: boolean, className?: string) =>
  `${FIELD} ${hasError ? FIELD_ERROR : FIELD_NORMAL} ${className ?? ''}`
