'use client'

import { useMotionPaused } from '@/app/lib/hooks/useMotionPaused'
import { BashHeader } from './_components/BashHeader'
import { BashHero } from './_components/BashHero'
import { BashDetails } from './_components/BashDetails'
import { BashTickets } from './_components/BashTickets'
import { BashSupport } from './_components/BashSupport'
import { BashContact } from './_components/BashContact'

const BubbleBash = ({ content }: { content: unknown }) => {
  // the same switch as the rest of the site: the video and the drifting bubbles stop together
  const { paused, toggle } = useMotionPaused()

  return (
    <main id="main-content" className="min-h-screen bg-[#040608] text-white">
      <BashHeader content={content} paused={paused} onTogglePaused={toggle} />
      <BashHero content={content} />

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
