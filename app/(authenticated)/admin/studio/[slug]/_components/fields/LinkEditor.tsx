'use client'

import type { LinkValue, ScalarField } from '@/lib/studio/fields'
import { safeHref } from '@/lib/studio/links'
import { Hint, INPUT, LINK_PROBLEM, Label, SITE_PAGES_LIST } from './ui'

/** A button or link: its words, and where it goes. */
export function LinkEditor({
  spec,
  value,
  onChange,
  id
}: {
  spec: ScalarField
  value: LinkValue
  onChange: (v: LinkValue) => void
  id: string
}) {
  return (
    <fieldset className="grid grid-cols-1 gap-1.5">
      <legend className="contents">
        <Label
          optional={spec.optional}
          extra={
            spec.optional &&
            (value.label || value.href) && (
              <button
                type="button"
                className="text-xs font-medium text-sky-700 hover:underline"
                onClick={() => onChange({ label: '', href: '' })}
              >
                Remove
              </button>
            )
          }
        >
          {spec.label}
        </Label>
      </legend>
      <label htmlFor={`${id}-label`} className="sr-only">
        {spec.label}: button text
      </label>
      <input
        id={`${id}-label`}
        className={INPUT}
        value={value.label}
        maxLength={40}
        placeholder={spec.optional ? 'Button text (leave empty to hide it)' : 'Button text'}
        onChange={(e) => onChange({ ...value, label: e.target.value })}
      />
      <label htmlFor={`${id}-href`} className="sr-only">
        {spec.label}: goes to
      </label>
      <input
        id={`${id}-href`}
        className={INPUT}
        list={SITE_PAGES_LIST}
        value={value.href}
        placeholder="Goes to: /concerts or https://…"
        onChange={(e) => onChange({ ...value, href: e.target.value.trim() })}
      />
      {value.href && !safeHref(value.href) ? <Hint error>{LINK_PROBLEM}</Hint> : spec.hint && <Hint>{spec.hint}</Hint>}
    </fieldset>
  )
}
