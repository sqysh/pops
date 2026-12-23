'use client'

import { Search, X } from 'lucide-react'

/* What goes in a table's toolbar and its empty state: search, filter tabs, and "nothing found". */

export function TableSearch({
  value,
  onChange,
  placeholder = 'Search...'
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="flex items-center gap-2 h-9 px-3 border border-neutral-300 bg-white flex-1 min-w-48 max-w-80 focus-within:ring-2 focus-within:ring-blaze focus-within:border-blaze">
      <Search className="w-4 h-4 text-neutral-400 shrink-0" aria-hidden="true" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-transparent text-neutral-900 placeholder:text-neutral-400 outline-none w-full"
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="shrink-0 p-1 -mr-1 rounded text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          aria-label="Clear search"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

/** Segmented control: one connected group, not four floating buttons. */
export function TableFilterPills({
  options,
  active,
  onChange
}: {
  options: { label: string; value: string }[]
  active: string
  onChange: (value: string) => void
}) {
  return (
    <div
      className="flex items-center h-9 border border-neutral-300 bg-white divide-x divide-neutral-300"
      role="group"
      aria-label="Filter"
    >
      {options.map(({ label, value }) => {
        const isActive = active === value

        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-pressed={isActive}
            className={`h-full px-3.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset ${
              isActive ? 'bg-neutral-900 text-neutral-50' : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

export function TableEmptyState({
  noun = 'results',
  isFiltered,
  onClear
}: {
  noun?: string
  isFiltered: boolean
  onClear: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center h-48 gap-3 px-4 text-center">
      <p className="text-neutral-600">No {noun} found</p>
      {isFiltered && (
        <button
          type="button"
          onClick={onClear}
          className="font-medium text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}
