'use client'

import { FieldLabel } from './fields'
/* The body and sections of a drawer. */

/** Icon, label, then a bordered card. The shape every detail drawer repeats. */
export const DrawerSection = ({
  label,
  icon: Icon,
  children
}: {
  label: string
  icon?: React.ElementType
  children: React.ReactNode
}) => (
  <section className="flex flex-col gap-2">
    <div className="flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4 text-neutral-400 shrink-0" aria-hidden="true" />}
      <FieldLabel>{label}</FieldLabel>
    </div>
    <div className="border border-neutral-200 bg-neutral-50 px-3 py-3 flex flex-col gap-2">{children}</div>
  </section>
)

/** The scrolling body every drawer shares. */
export const DrawerBody = ({ children }: { children: React.ReactNode }) => (
  <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 flex flex-col gap-5">{children}</div>
)
