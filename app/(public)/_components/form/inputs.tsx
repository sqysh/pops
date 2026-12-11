'use client'

import { fieldClass, useField } from './context'

/* The text input, text area and dropdown, styled alike and wired to their FormField. */

export function FormInput({ className, id, type = 'text', ...props }: React.ComponentProps<'input'>) {
  const field = useField(id)

  return (
    <input
      {...props}
      id={field.id}
      type={type}
      autoCapitalize={type === 'email' ? 'off' : props.autoCapitalize}
      spellCheck={type === 'email' ? false : props.spellCheck}
      aria-invalid={field.hasError || undefined}
      aria-describedby={props['aria-describedby'] ?? field.describedBy}
      className={fieldClass(field.hasError, className)}
    />
  )
}

export function FormTextarea({ className, id, rows = 4, ...props }: React.ComponentProps<'textarea'>) {
  const field = useField(id)

  return (
    <textarea
      {...props}
      id={field.id}
      rows={rows}
      aria-invalid={field.hasError || undefined}
      aria-describedby={props['aria-describedby'] ?? field.describedBy}
      className={`${fieldClass(field.hasError, className)} resize-none`}
    />
  )
}

export function FormSelect({ className, id, children, ...props }: React.ComponentProps<'select'>) {
  const field = useField(id)

  return (
    <select
      {...props}
      id={field.id}
      aria-invalid={field.hasError || undefined}
      aria-describedby={props['aria-describedby'] ?? field.describedBy}
      className={`${fieldClass(field.hasError, className)} cursor-pointer [&>option]:bg-black [&>option]:text-white`}
    >
      {children}
    </select>
  )
}
