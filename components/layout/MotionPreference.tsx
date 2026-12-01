'use client'

import { useEffect } from 'react'
import { useAppStore, MOTION_STORAGE_KEY } from '@/stores/useAppStore'
import { useMotionPaused } from '@/app/lib/hooks/useMotionPaused'

/**
 * Applies the visitor's motion choice to the page: CSS animations pause through
 * the html[data-motion-paused] rule in globals.css, scripted (framer-motion)
 * movement stops through MotionConfig in RootLayoutShell, and this stops the
 * background videos. Renders nothing.
 */
export function MotionPreference() {
  const { paused } = useMotionPaused()
  const setChoice = useAppStore((state) => state.setMotionChoice)

  // bring back the choice made on an earlier visit
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(MOTION_STORAGE_KEY)
      if (saved === 'true' || saved === 'false') setChoice(saved === 'true', false)
    } catch {
      // storage can be blocked; nothing to bring back
    }
  }, [setChoice])

  useEffect(() => {
    document.documentElement.dataset.motionPaused = String(paused)

    // only the self-starting videos: a video someone pressed play on is theirs to stop
    const sync = (root: ParentNode) =>
      root.querySelectorAll<HTMLVideoElement>('video[autoplay]').forEach((video) => {
        if (paused) video.pause()
        else video.play().catch(() => {})
      })

    sync(document)

    // videos on pages the visitor navigates to later
    const observer = new MutationObserver((records) => {
      if (!paused) return
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) sync(node)
        })
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })

    return () => observer.disconnect()
  }, [paused])

  return null
}
