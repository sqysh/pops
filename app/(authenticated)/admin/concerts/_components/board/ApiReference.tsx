'use client'

import { useState } from 'react'
import { ChevronDown, Plug } from 'lucide-react'

const ENDPOINTS = [
  {
    method: 'GET',
    path: '/events',
    label: 'List events',
    href: 'https://docs.getcuebox.com/docs/external/cuebox-external-service-list-events'
  },
  {
    method: 'GET',
    path: '/events/:id',
    label: 'Get an event by ID',
    href: 'https://docs.getcuebox.com/docs/external/cuebox-external-service-get-event'
  },
  {
    method: 'GET',
    path: '/events/:id/instances',
    label: 'List instances for an event',
    href: 'https://docs.getcuebox.com/docs/external/cuebox-external-service-list-event-instances-for-event'
  },
  {
    method: 'GET',
    path: '/event-instances',
    label: 'List event instances',
    href: 'https://docs.getcuebox.com/docs/external/cuebox-external-service-list-event-instances'
  },
  {
    method: 'GET',
    path: '/event-instances/:id',
    label: 'Get an event instance by ID',
    href: 'https://docs.getcuebox.com/docs/external/cuebox-external-service-get-event-instance'
  }
]

/** The CueBox endpoints this board reads, folded away until someone needs them. */
export function ApiReference() {
  const [apiExpanded, setApiExpanded] = useState(false)
  return (
    <div className="border-t border-neutral-200">
      <button
        type="button"
        onClick={() => setApiExpanded((v) => !v)}
        aria-expanded={apiExpanded}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-neutral-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset"
      >
        <span className="flex items-center gap-2 text-neutral-600">
          <Plug className="w-4 h-4" aria-hidden="true" />
          <span className="font-medium">CueBox API reference</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-neutral-400 transition-transform ${apiExpanded ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {apiExpanded && (
        <ul role="list" className="border-t border-neutral-200">
          {ENDPOINTS.map(({ method, path, label, href }) => (
            <li key={path} className="border-b border-neutral-100 last:border-0">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 px-4 py-2 min-h-8 hover:bg-neutral-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset"
              >
                <span className="text-xs font-medium uppercase text-emerald-700 w-9 shrink-0">{method}</span>
                <code className="font-mono text-neutral-900 w-56 shrink-0 truncate">{path}</code>
                <span className="text-neutral-500 truncate">{label}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
