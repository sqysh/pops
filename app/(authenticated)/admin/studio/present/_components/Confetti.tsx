'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'

const COLOURS = ['#ff2952', '#f5c542', '#ffffff', '#da0032', '#fff2b8']

/** A burst of confetti from the open box: pieces fly up and out, then tumble down. */
export function Confetti({ count = 90 }: { count?: number }) {
  // made once, when the burst starts
  const [pieces] = useState(() =>
    Array.from({ length: count }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1
      const speed = 220 + Math.random() * 320
      return {
        id: i,
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
        fall: 380 + Math.random() * 320,
        spin: (Math.random() - 0.5) * 900,
        w: 6 + Math.random() * 7,
        h: 8 + Math.random() * 10,
        colour: COLOURS[i % COLOURS.length],
        round: Math.random() < 0.3,
        delay: Math.random() * 0.15,
        duration: 2.2 + Math.random() * 1.2
      }
    })
  )

  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-30" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className={`absolute block ${p.round ? 'rounded-full' : 'rounded-[2px]'}`}
          style={{ width: p.w, height: p.round ? p.w : p.h, background: p.colour }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{ x: [0, p.x, p.x * 1.15], y: [0, p.y, p.y + p.fall], rotate: [0, p.spin / 2, p.spin], opacity: [1, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, times: [0, 0.35, 1], ease: ['easeOut', 'easeIn'] }}
        />
      ))}
    </div>
  )
}
