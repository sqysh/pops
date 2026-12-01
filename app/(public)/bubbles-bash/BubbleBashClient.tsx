'use client'

import { useState, useSyncExternalStore } from 'react'
import { BashHeader } from './_components/BashHeader'
import { BashHero } from './_components/BashHero'
import { BashDetails } from './_components/BashDetails'
import { BashTickets } from './_components/BashTickets'
import { BashSupport } from './_components/BashSupport'
import { BashContact } from './_components/BashContact'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const watchReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const BubbleBash = ({ content }: { content: unknown }) => {
  // the video and the drifting bubbles stop together; see the [data-bash-paused] rule in globals.css.
  // Until the visitor presses the button, follow their device's less-motion setting.
  const prefersReducedMotion = useSyncExternalStore(
    watchReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  )
  const [chosen, setChosen] = useState<boolean | null>(null)
  const paused = chosen ?? prefersReducedMotion

  return (
    <main id="bubbles-bash" data-bash-paused={paused} className="min-h-screen bg-[#040608] text-white">
      <BashHeader content={content} paused={paused} onTogglePaused={() => setChosen(!paused)} />
      <BashHero content={content} paused={paused} />

      <div className="max-w-7xl mx-auto px-6 py-20">
        <BashDetails content={content} />
        <BashTickets content={content} />
        <BashSupport content={content} />
        <BashContact content={content} />
      </div>
    </main>
  )
}

export default BubbleBash
