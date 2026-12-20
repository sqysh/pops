'use client'

import { useEffect, useState } from 'react'

const PAD = 6

/**
 * Dims the screen except around `target`, the part Sqysh is talking about,
 * following it as the layout settles; with no target the whole screen dims.
 * Clicks on the dimmed screen do nothing, so the tour can't be lost by accident.
 */
export function Spotlight({ target }: { target: (() => Element | null) | undefined }) {
  const [rect, setRect] = useState<DOMRect | null>(null)

  useEffect(() => {
    const element = target?.() ?? null
    element?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    const measure = () => {
      const el = target?.() ?? null
      const r = el?.getBoundingClientRect()
      setRect(r && r.width > 0 && r.height > 0 ? r : null)
    }
    measure()
    // panels open, fonts and the page frame load: keep up with where it is
    const timer = setInterval(measure, 250)
    window.addEventListener('resize', measure)
    return () => {
      clearInterval(timer)
      window.removeEventListener('resize', measure)
    }
  }, [target])

  return (
    <div className="fixed inset-0 z-[90]" aria-hidden="true">
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-md transition-all duration-300 ease-out"
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
            // a bright Pops-red ring and glow, so a small button stands out on the dark top bar as well as the light panels
            boxShadow: '0 0 0 3px #ff2952, 0 0 22px 6px rgba(255, 41, 82, 0.55), 0 0 0 9999px rgba(15, 17, 21, 0.55)'
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-[rgba(15,17,21,0.55)]" />
      )}
    </div>
  )
}
