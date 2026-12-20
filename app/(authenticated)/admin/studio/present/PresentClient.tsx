'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { SqyshMascot, type SqyshHandle } from '@/components/common/SqyshMascot'
import { FloatingParticles } from '@/components/layout/FloatingParticles'
import { POPS_SQYSH } from '@/lib/constants/sqysh'
import { useTypewriter } from '@/components/studio/tour/useTypewriter'
import { GiftBox, type GiftState } from './_components/GiftBox'
import { Confetti } from './_components/Confetti'
import { SenderBar } from './_components/SenderBar'

/** Studio's tours, played afresh after the present so Sqysh starts from the beginning. */
const TOURS = ['pages', 'editor']

/** The width Studio's editor needs (its "bigger screen" notice shows below it). */
const COMPUTER = '(min-width: 1024px)'

interface Props {
  firstName: string
  /** For super users: who the email goes to, and the email itself to preview. */
  sender: { to: string[]; preview: string } | null
}

/**
 * The present: wrapped in the Pops red, it unwraps when opened (the bow comes
 * undone, the lid flies off, confetti), Sqysh rises out of it and explains,
 * and then it's on to Studio, where his tour starts. On a phone he asks for
 * the same link on a computer instead, since Studio needs one.
 */
export function PresentClient({ firstName, sender }: Props) {
  const router = useRouter()
  const reduced = useReducedMotion()
  const mascot = useRef<SqyshHandle>(null)
  const [state, setState] = useState<GiftState>('wrapped')
  const [talking, setTalking] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [computer, setComputer] = useState(true)
  // a fresh key replays the whole thing (the super users' "Play it again")
  const [round, setRound] = useState(0)

  useEffect(() => {
    const query = window.matchMedia(COMPUTER)
    const update = () => setComputer(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const say = computer
    ? `Surprise, ${firstName}! I’m Sqysh. The whole website is yours to edit now, with Studio: every page, the menus and the forms. Let me show you around!`
    : `Surprise, ${firstName}! I’m Sqysh. The whole website is yours to edit now, with Studio. It needs a bigger screen, so open this same link on your computer and I’ll show you around there.`
  const { shown, done, finish } = useTypewriter(say, talking)

  const open = () => {
    if (state !== 'wrapped') return
    setState('opening')
    setTimeout(() => setState('open'), reduced ? 300 : 1100)
    setTimeout(() => {
      setTalking(true)
      mascot.current?.play('boop')
    }, reduced ? 600 : 2000)
  }

  useEffect(() => {
    if (done && talking) mascot.current?.play('present')
  }, [done, talking])

  const goToStudio = () => {
    try {
      for (const tour of TOURS) localStorage.removeItem(`pops-studio-tour:${tour}`)
    } catch {}
    setLeaving(true)
    setTimeout(() => router.push('/admin/studio'), reduced ? 0 : 600)
  }

  const replay = () => {
    setState('wrapped')
    setTalking(false)
    setLeaving(false)
    setRound((r) => r + 1)
  }

  return (
    // my-auto on the content centres it, and lets a phone scroll when it's taller than the screen (justify-center would cut off its top)
    <main className={`relative flex min-h-dvh flex-col items-center overflow-x-hidden bg-black px-4 pb-16 text-white ${sender ? '' : 'pt-16'}`}>
      {sender && <SenderBar to={sender.to} preview={sender.preview} onReplay={replay} />}
      <FloatingParticles count={60} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#da003240_0%,transparent_65%)]" aria-hidden="true" />

      <motion.div
        key={round}
        className="relative my-auto flex w-full max-w-lg flex-col items-center"
        animate={leaving ? { opacity: 0, scale: 0.96 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* above the present: the invitation, then what Sqysh says */}
        <div className="relative z-40 mb-6 flex min-h-36 w-full items-end justify-center">
          <AnimatePresence mode="wait">
            {state === 'wrapped' ? (
              <motion.div key="invite" className="text-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <p className="font-changa text-sm uppercase tracking-[0.4em] text-blaze-text">A present for you</p>
                <h1 className="mt-3 font-changa text-4xl uppercase 430:text-5xl">For you, {firstName}</h1>
              </motion.div>
            ) : talking ? (
              <motion.div
                key="speech"
                role="status"
                className="relative w-full rounded-lg bg-white px-5 py-4 text-neutral-900 shadow-2xl"
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                onClick={finish}
              >
                <p className="sr-only">{say}</p>
                <p aria-hidden="true" className="min-h-16 text-base leading-relaxed">
                  {shown}
                  {!done && <span className="ml-0.5 inline-block h-4 w-px -mb-0.5 animate-pulse bg-blaze" />}
                </p>
                <span aria-hidden="true" className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white" />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* the box opens with a click too; the button below is the way in for keyboards and screen readers */}
        <div onClick={open} className={`relative ${state === 'wrapped' ? 'cursor-pointer' : ''}`}>
          <GiftBox
            state={state}
            inside={
              <motion.div
                initial={false}
                animate={state === 'open' ? { y: -60, scale: 1, opacity: 1 } : { y: 90, scale: 0.5, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 160, damping: 14 }}
              >
                <SqyshMascot ref={mascot} size={150} talking={talking && !done} palette={POPS_SQYSH} label="Sqysh" />
              </motion.div>
            }
          />
          {state === 'open' && !reduced && <Confetti />}
        </div>

        <div className="mt-10 flex min-h-12 flex-col items-center gap-3">
          {state === 'wrapped' && (
            <motion.button
              type="button"
              onClick={open}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="h-12 bg-blaze px-8 text-sm font-bold uppercase tracking-[0.15em] text-white hover:bg-blazehover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Open your present
            </motion.button>
          )}
          {done &&
            (computer ? (
              <motion.button
                type="button"
                onClick={goToStudio}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-12 bg-blaze px-8 text-sm font-bold uppercase tracking-[0.15em] text-white hover:bg-blazehover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Show me around
              </motion.button>
            ) : (
              <Link href="/admin/dashboard" className="text-sm text-white/70 underline underline-offset-4 hover:text-white">
                Back to the dashboard
              </Link>
            ))}
        </div>
      </motion.div>
    </main>
  )
}
