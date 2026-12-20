'use client'

import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

export type GiftState = 'wrapped' | 'opening' | 'open'

const GOLD = 'linear-gradient(90deg, #c9921d, #f5c542 45%, #fff2b8 55%, #f5c542 65%, #c9921d)'

/**
 * The present, in the Pops red with a gold ribbon. Wrapped, it gives a little
 * wiggle now and then; opening, the bow comes undone and the lid flies off;
 * open, whatever is inside (Sqysh) rises out of the box.
 */
export function GiftBox({ state, inside }: { state: GiftState; inside: ReactNode }) {
  const reduced = useReducedMotion()
  const wrapped = state === 'wrapped'
  const lidOff = state !== 'wrapped'

  return (
    <motion.div
      className="relative h-72 w-72 430:h-80 430:w-80"
      animate={wrapped && !reduced ? { rotate: [0, -4, 4, -3, 3, 0] } : { rotate: 0 }}
      transition={wrapped ? { duration: 0.7, repeat: Infinity, repeatDelay: 2.4, delay: 1 } : { duration: 0.2 }}
    >
      {/* what's inside, behind the box's front so it rises out of it */}
      <div className="absolute inset-x-0 bottom-24 z-0 flex justify-center">{inside}</div>

      {/* the box */}
      <div className="absolute inset-x-6 bottom-0 z-10 h-44 rounded-b-md border-2 border-[#8f0020] bg-linear-to-b from-[#e3003a] to-[#a8001f] shadow-[0_30px_60px_-20px_rgba(218,0,50,0.6)]">
        <div className="absolute inset-y-0 left-1/2 w-9 -translate-x-1/2" style={{ background: GOLD }} />
        {/* the inside edge, seen once the lid is off */}
        <motion.div
          className="absolute inset-x-0 top-0 h-3 bg-[#6d0018]"
          initial={false}
          animate={{ opacity: lidOff ? 1 : 0 }}
        />
      </div>

      {/* the lid, with its bow */}
      <motion.div
        className="absolute inset-x-2 bottom-44 z-20 h-14"
        initial={false}
        animate={
          lidOff
            ? reduced
              ? { opacity: 0 }
              : { y: -260, x: 140, rotate: 38, opacity: 0 }
            : { y: 0, x: 0, rotate: 0, opacity: 1 }
        }
        transition={{ duration: 0.9, delay: 0.35, ease: [0.3, 0.7, 0.4, 1] }}
      >
        <div className="absolute inset-0 rounded-md border-2 border-[#8f0020] bg-linear-to-b from-[#ff2952] to-[#d4002e]">
          <div className="absolute inset-y-0 left-1/2 w-9 -translate-x-1/2" style={{ background: GOLD }} />
        </div>
        {/* the bow: two loops and a knot, which come undone first */}
        <motion.div
          className="absolute -top-14 left-1/2 h-16 w-40 -translate-x-1/2"
          initial={false}
          animate={lidOff ? { scale: 0, rotate: -90, opacity: 0 } : { scale: 1, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <span className="absolute left-2 top-2 h-12 w-16 -rotate-12 rounded-[50%] border-[7px] border-[#f5c542] bg-transparent" />
          <span className="absolute right-2 top-2 h-12 w-16 rotate-12 rounded-[50%] border-[7px] border-[#f5c542] bg-transparent" />
          <span className="absolute bottom-0 left-1/2 h-7 w-9 -translate-x-1/2 rounded-md" style={{ background: GOLD }} />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
