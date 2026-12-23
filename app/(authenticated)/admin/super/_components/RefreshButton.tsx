'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { RefreshCw } from 'lucide-react'

/** Reloads the page's server data. Stays "Refreshing" until the new data has arrived. */
export function RefreshButton({ className = '' }: { className?: string }) {
  const router = useRouter()
  const [refreshing, startRefresh] = useTransition()

  return (
    <button
      type="button"
      onClick={() => startRefresh(() => router.refresh())}
      disabled={refreshing}
      className={`flex items-center gap-1.5 transition-colors disabled:opacity-60 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze ${className}`}
    >
      <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
      {refreshing ? 'Refreshing' : 'Refresh'}
    </button>
  )
}
