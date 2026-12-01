'use client'

import { useSyncExternalStore } from 'react'
import { useAppStore } from '@/stores/useAppStore'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const watchReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * Whether moving content (the hero video, drifting bubbles and particles, the
 * sponsor scroller, shimmering headings) is stopped. Until the visitor presses a
 * pause or play button, this follows their device's reduce-motion setting; after
 * that, their choice wins and is remembered. One switch for the whole site.
 */
export function useMotionPaused() {
  const prefersReducedMotion = useSyncExternalStore(
    watchReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  )
  const choice = useAppStore((state) => state.motionChoice)
  const setChoice = useAppStore((state) => state.setMotionChoice)

  const paused = choice ?? prefersReducedMotion
  return { paused, toggle: () => setChoice(!paused) }
}
