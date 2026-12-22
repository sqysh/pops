'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { SqyshMascot, type SqyshHandle } from '@/components/common/SqyshMascot'
import { POPS_SQYSH } from '@/lib/constants/sqysh'
import type { MoveName } from '@/lib/sqysh/moves'
import { Spotlight } from './Spotlight'
import { useTypewriter } from './useTypewriter'

export interface TourStep {
  /** The part of the screen Sqysh is talking about; none dims the whole screen. */
  target?: () => Element | null
  say: string
  move?: MoveName
}

interface Props {
  /** Which screen's tour, so each plays once by itself: the Pages list, the editor, Menus. */
  tour: string
  steps: TourStep[]
  /** What changed since the last release, played once to someone who has already had the tour. */
  news?: { tour: string; steps: TourStep[] }
}

const seenKey = (tour: string) => `pops-studio-tour:${tour}`

function seen(tour: string) {
  try {
    return localStorage.getItem(seenKey(tour)) !== null
  } catch {
    return true // storage blocked: don't keep replaying it
  }
}

function markSeen(tour: string) {
  try {
    localStorage.setItem(seenKey(tour), new Date().toISOString())
  } catch {}
}

const BUTTON = 'h-8 rounded px-3 text-xs font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze'


/**
 * Sqysh's walkthrough of a Studio screen. The first time someone opens the
 * screen he shows them around it, a step at a time, spotlighting each part as
 * he talks about it; after that he waits in the corner, and clicking him plays
 * the tour again.
 */
export function SqyshTour({ tour, steps: tourSteps, news }: Props) {
  const [step, setStep] = useState<number | null>(null)
  const [playingNews, setPlayingNews] = useState(false)
  const steps = playingNews && news ? news.steps : tourSteps
  const mascot = useRef<SqyshHandle>(null)
  const running = step !== null
  const current = running ? steps[step] : null
  const { shown, done, finish: finishTyping } = useTypewriter(current?.say ?? '', running)

  const start = useCallback(() => {
    setPlayingNews(false)
    setStep(0)
  }, [])
  const close = useCallback(() => {
    // someone new to the screen has just had the whole tour, so the news is nothing new to them
    if (news) markSeen(news.tour)
    if (!playingNews) markSeen(tour)
    setStep(null)
  }, [tour, news, playingNews])

  // the first visit: give the screen a moment to settle, then start; later, once, what's new
  useEffect(() => {
    const fresh = !seen(tour)
    if (!fresh && (!news || seen(news.tour))) return
    const timer = setTimeout(() => {
      setPlayingNews(!fresh)
      setStep(0)
    }, 900)
    return () => clearTimeout(timer)
  }, [tour, news])

  useEffect(() => {
    if (current) mascot.current?.play(current.move ?? (step === 0 ? 'scan' : 'present'))
  }, [current, step])

  useEffect(() => {
    if (!running) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') setStep((s) => (s !== null && s < steps.length - 1 ? s + 1 : s))
      if (e.key === 'ArrowLeft') setStep((s) => (s ? s - 1 : s))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [running, close, steps.length])

  const last = running && step === steps.length - 1
  const next = () => {
    // the first click finishes the sentence, the next moves on
    if (!done) return finishTyping()
    if (last) return close()
    setStep((s) => (s ?? 0) + 1)
  }

  return (
    <>
      {running && <Spotlight target={current?.target} />}
      <div className="fixed bottom-4 right-4 z-[95] flex flex-col items-end gap-2 pointer-events-none">
        <AnimatePresence>
          {running && current && (
            <motion.div
              role="dialog"
              aria-label="Studio tour"
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              style={{ transformOrigin: 'bottom right' }}
              className="pointer-events-auto relative w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-neutral-200 bg-white text-neutral-900 shadow-2xl"
            >
              {/* the bubble's tail, pointing down at Sqysh */}
              <span aria-hidden="true" className="absolute -bottom-1.5 right-10 h-3 w-3 rotate-45 border-b border-r border-neutral-200 bg-white" />
              <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-blaze">
                  Sqysh{playingNews ? ' · What’s new' : ''} · {step + 1} of {steps.length}
                </p>
                <button type="button" onClick={close} aria-label="Close the tour" className="-m-1.5 p-1.5 text-neutral-500 hover:text-neutral-900">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="space-y-4 p-4">
                {/* read out whole; the typing is only for the eye */}
                <p className="sr-only" aria-live="polite">
                  {current.say}
                </p>
                <p aria-hidden="true" className="min-h-16 text-sm leading-relaxed">
                  {shown}
                  {!done && <span className="ml-0.5 inline-block h-4 w-px -mb-0.5 animate-pulse bg-blaze" />}
                </p>
                <div className="flex items-center gap-2">
                  {!last && (
                    <button type="button" onClick={close} className="mr-auto text-xs text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline">
                      Skip the tour
                    </button>
                  )}
                  {step > 0 && (
                    <button type="button" onClick={() => setStep(step - 1)} className={`${BUTTON} ml-auto text-neutral-700 hover:bg-neutral-100`}>
                      Back
                    </button>
                  )}
                  <button type="button" onClick={next} className={`${BUTTON} ${step === 0 ? 'ml-auto' : ''} bg-blaze text-white hover:bg-blazehover`}>
                    {last ? 'Done' : 'Next'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="group pointer-events-auto flex items-center gap-2">
          {!running && (
            <span className="rounded-full bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow transition-opacity group-hover:opacity-100">
              Show me around
            </span>
          )}
          <SqyshMascot
            ref={mascot}
            size={running ? 88 : 52}
            talking={running && !done}
            expanded={running}
            palette={POPS_SQYSH}
            label={running ? 'Sqysh' : 'Sqysh: show me around this screen'}
            onBoop={running ? undefined : start}
          />
        </div>
      </div>
    </>
  )
}
