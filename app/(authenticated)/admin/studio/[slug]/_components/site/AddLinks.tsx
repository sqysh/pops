'use client'

import { useState } from 'react'
import { safeHref } from '@/lib/studio/links'
import type { MenuPage } from './loadSiteParts'

interface Props {
  /** Where new links can go: the top row or a dropdown, or a footer column. */
  targets: { value: string; label: string }[]
  pages: MenuPage[]
  onAdd: (links: { label: string; href: string }[], target: string) => void
}

const INPUT = 'h-9 w-full rounded border border-neutral-300 bg-white px-2.5 text-sm text-neutral-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30'
const BUTTON = 'h-9 rounded border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 hover:border-neutral-500 disabled:opacity-40 disabled:hover:border-neutral-300'

/** WordPress's "Add menu items": tick pages of the site, or type a link to anywhere. */
export function AddLinks({ targets, pages, onAdd }: Props) {
  const [target, setTarget] = useState(targets[0]?.value ?? '')
  const [search, setSearch] = useState('')
  const [ticked, setTicked] = useState<string[]>([])
  const [label, setLabel] = useState('')
  const [href, setHref] = useState('')
  const [error, setError] = useState<string | null>(null)
  // a target that's gone (its dropdown was removed) falls back to the first
  const where = targets.some((t) => t.value === target) ? target : (targets[0]?.value ?? '')

  const shown = pages.filter((p) => `${p.name} ${p.path}`.toLowerCase().includes(search.trim().toLowerCase()))

  const addPages = () => {
    // each link starts with its page's name, which its bar can change
    onAdd(
      pages.filter((p) => ticked.includes(p.path)).map((p) => ({ label: p.name, href: p.path })),
      where
    )
    setTicked([])
  }

  const addCustom = () => {
    const address = href.trim()
    if (!label.trim()) return setError('Give the link a name.')
    if (!address || !safeHref(address)) return setError('An address starts with /, https://, mailto: or tel:.')
    setError(null)
    onAdd([{ label: label.trim(), href: address }], where)
    setLabel('')
    setHref('')
  }

  return (
    <div className="grid gap-5">
      {targets.length > 1 && (
        <label className="grid gap-1 text-xs font-medium text-neutral-700">
          Add to
          <select value={where} onChange={(e) => setTarget(e.target.value)} className={INPUT}>
            {targets.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      )}

      <section aria-label="Pages" className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-600">Pages</h3>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pages" aria-label="Search pages" className={INPUT} />
        <ul className="grid max-h-64 overflow-y-auto rounded border border-neutral-200 bg-white">
          {shown.map((p) => (
            <li key={p.path} className="border-b border-neutral-100 last:border-0">
              <label className="flex cursor-pointer items-center gap-2 px-2.5 py-1.5 hover:bg-neutral-50">
                <input
                  type="checkbox"
                  checked={ticked.includes(p.path)}
                  onChange={(e) => setTicked((t) => (e.target.checked ? [...t, p.path] : t.filter((x) => x !== p.path)))}
                  className="h-4 w-4 accent-sky-600"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-neutral-900">{p.name}</span>
                  <span className="block truncate font-mono text-[11px] text-neutral-500">{p.path}</span>
                </span>
              </label>
            </li>
          ))}
          {shown.length === 0 && <li className="px-2.5 py-2 text-sm text-neutral-500">No pages match.</li>}
        </ul>
        <button type="button" disabled={!ticked.length} onClick={addPages} className={`${BUTTON} justify-self-start`}>
          Add {ticked.length > 1 ? `${ticked.length} pages` : 'to the menu'}
        </button>
      </section>

      <section aria-label="Custom link" className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-600">Custom link</h3>
        <label className="grid gap-1 text-xs font-medium text-neutral-700">
          Name
          <input value={label} maxLength={40} onChange={(e) => setLabel(e.target.value)} placeholder="Tickets" className={INPUT} />
        </label>
        <label className="grid gap-1 text-xs font-medium text-neutral-700">
          Address
          <input value={href} onChange={(e) => setHref(e.target.value)} placeholder="https://…" className={INPUT} />
        </label>
        {error && <p className="text-xs text-red-700">{error}</p>}
        <button type="button" onClick={addCustom} className={`${BUTTON} justify-self-start`}>
          Add to the menu
        </button>
      </section>
    </div>
  )
}
