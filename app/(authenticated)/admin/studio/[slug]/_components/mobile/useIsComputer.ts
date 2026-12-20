'use client'

import { useSyncExternalStore } from 'react'

/** The width the full editor needs: below it, Studio edits in its phone layout. */
const COMPUTER = '(min-width: 1024px)'

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(COMPUTER)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** Whether the screen is big enough for the full editor; null until the browser can say (while the page is drawn on the server). */
export function useIsComputer(): boolean | null {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(COMPUTER).matches,
    () => null
  )
}
