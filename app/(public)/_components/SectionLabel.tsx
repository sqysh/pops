/**
 * A section's small red heading with a short red dash before it, as on the
 * sponsorship and advertising pages. `className` sets the space below it.
 */
export function SectionLabel({ id, className = 'mb-8', children }: { id?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="w-4 h-px bg-blaze shrink-0" aria-hidden="true" />
      <h2 id={id} className="font-changa text-sm uppercase tracking-[0.25em] text-blaze-text">
        {children}
      </h2>
    </div>
  )
}
