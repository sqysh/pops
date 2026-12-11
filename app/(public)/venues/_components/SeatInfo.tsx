'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { seatInfoVariants } from '@/app/lib/constants/motion'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/venues'

export interface SVGSeatProps {
  seat?: string
  level?: string
  price?: string
}

export const EMPTY_SEAT: SVGSeatProps = {}

// ── Seat info ─────────────────────────────────────────────────────────────────
export function SeatInfo({ data, content }: { data: SVGSeatProps; content?: unknown }) {
  const { t } = pageCopy(content, pageContent)
  const fields = [
    { label: t('venues_seat_info_level'), value: data.level },
    { label: t('venues_seat_info_seat'), value: data.seat },
    { label: t('venues_seat_info_price'), value: data.price }
  ].filter((f) => f.value)

  if (!fields.length) {
    return (
      <p className="text-center text-[10px] font-changa tracking-[0.2em] uppercase text-white/60 py-4">
        {t('venues_seat_info_empty')}
      </p>
    )
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${data.seat}-${data.level}`}
        variants={seatInfoVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="flex items-center justify-center gap-4 760:gap-6 py-3 760:py-4 border border-white/10 bg-white/5 flex-wrap"
      >
        {fields.map(({ label, value }, f) => (
          <div key={f} className="flex flex-col items-center gap-0.5">
            <span className="font-changa text-[10px] uppercase tracking-[0.25em] text-blaze-text">{label}</span>
            <span className="font-lato text-sm text-white">{value}</span>
          </div>
        ))}
      </motion.div>
    </AnimatePresence>
  )
}

// ── Section heading ───────────────────────────────────────────────────────────
