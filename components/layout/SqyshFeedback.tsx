'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Heart, Info, Lightbulb, Loader2, MessageCircle, MonitorSmartphone, Send, X } from 'lucide-react'
import { SqyshMascot } from '@/components/common/SqyshMascot'
import { useTypewriter } from '@/components/studio/tour/useTypewriter'
import { sendSiteFeedback } from '@/lib/actions/sqysh/sendSiteFeedback'
import { POPS_SQYSH, sqyshSite } from '@/lib/constants/sqysh'
import { useKeyboardInset } from '@/lib/hooks/useKeyboardInset'
import type { FeedbackKind } from '@/lib/schemas/site-feedback.schema'

type View = 'menu' | 'about' | 'form' | 'sent'

const FORMS: Record<FeedbackKind, { title: string; prompt: string }> = {
  comment: { title: 'Feedback', prompt: 'I’m all ears! What do you like, what’s not working, or anything else on your mind?' },
  feature: { title: 'Request a feature', prompt: 'Ooh, ideas! What would you love the site to do?' },
  website: {
    title: 'Need a website?',
    prompt: 'I build websites like this one for orchestras, nonprofits and small businesses. Tell me a little about yours!'
  }
}

const SPEECH: Record<Exclude<View, 'form'>, string> = {
  menu: 'Hi, I’m Sqysh! I build and look after this website for The Pops. What can I help with?',
  about:
    'The Pops Orchestra of Bradenton & Sarasota is the premier pops orchestra on Florida’s Cultural Coast, bringing world-class music to Bradenton and Sarasota.',
  sent: 'Thank you! That came straight to me.'
}

const ABOUT_LINKS = [
  { href: '/concerts', label: 'Upcoming concerts' },
  { href: '/about', label: 'Our story' },
  { href: '/donate', label: 'Support the orchestra' },
  { href: '/subscribe', label: 'Join the newsletter' }
]

// on a phone, focusing the box throws the keyboard up over Sqysh's question before it's been read
const hasMouse = () => typeof window !== 'undefined' && matchMedia('(pointer: fine)').matches

const eyebrow = 'font-changa text-[11px] uppercase tracking-[0.25em] text-blaze-text'
const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze'
const option = `group flex w-full items-center gap-3 border border-white/15 px-3 py-2.5 text-left font-lato text-sm text-white hover:border-blaze hover:bg-white/5 active:scale-[0.98] transition-[color,background-color,border-color,transform] ${focusRing}`
const field = `w-full border border-white/15 bg-black px-3 py-2 font-lato text-base text-white placeholder:text-white/40 sm:text-sm ${focusRing}`

// what follows the speech rises in one item at a time once he's finished talking
const after = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } }
const item = { hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' as const } } }

/**
 * Sqysh in the corner of the public site, as on Little Paws: he types out a
 * greeting, then offers to tell you about the orchestra or take feedback, a
 * feature request or a website inquiry for himself. Questions for the
 * orchestra go to its own contact page.
 */
export function SqyshFeedback() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<View>('menu')
  const [kind, setKind] = useState<FeedbackKind>('comment')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [renderedAt, setRenderedAt] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const speech = view === 'form' ? FORMS[kind].prompt : SPEECH[view]
  const { shown, done } = useTypewriter(speech, open)
  const keyboard = useKeyboardInset(open)
  const dialogRef = useRef<HTMLDivElement>(null)
  const mascotRef = useRef<HTMLDivElement>(null)

  const close = () => {
    setOpen(false)
    // back to Sqysh, where a keyboard user opened him from
    mascotRef.current?.querySelector('button')?.focus()
    // back to the start next time, but keep a half-written message in case it was closed by mistake
    if (view !== 'form') setView('menu')
  }

  // focus follows the panel: into it when it opens, and back to its top on each new screen, as the
  // button that was pressed is gone; a screen reader then reads Sqysh's new line (the dialog's description)
  useEffect(() => {
    if (open) dialogRef.current?.focus()
  }, [open, view])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const startForm = (k: FeedbackKind) => {
    setKind(k)
    setError(null)
    // stamped when the form opens, so the bot check measures typing time rather than how long the page sat open
    setRenderedAt(Date.now())
    setView('form')
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      setError(null)
      const result = await sendSiteFeedback({ kind, message, email, page: pathname, website, renderedAt }).catch(() => null)
      if (!result?.success) {
        const fields = result && !result.success ? result.fieldErrors : undefined
        setError(fields?.email?.[0] ?? fields?.message?.[0] ?? (result && !result.success && result.error) ?? 'That didn’t send. Please try again.')
        return
      }
      setMessage('')
      setEmail('')
      setView('sent')
    })
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="sqysh-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
            aria-hidden="true"
            className="fixed inset-0 z-80 bg-black/50 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      <div
        className="pointer-events-none fixed left-3 z-90 flex flex-col items-start gap-2 sm:left-5"
        // clear of the iPhone home indicator; with the on-screen keyboard up, the panel rides just above it
        style={{ bottom: keyboard.inset ? `${keyboard.inset + 8}px` : 'max(12px, env(safe-area-inset-bottom))' }}
      >
        <AnimatePresence>
          {open && (
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-label="Sqysh"
              aria-describedby="sqysh-speech"
              tabIndex={-1}
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              style={{ transformOrigin: 'bottom left', ...(keyboard.inset ? { maxHeight: keyboard.height - 16 } : {}) }}
              className="pointer-events-auto relative flex max-h-[calc(100dvh-8rem)] w-80 focus:outline-none max-w-[calc(100vw-1.5rem)] flex-col border border-white/15 bg-black shadow-2xl"
            >
              {/* the speech bubble's tail, pointing down at Sqysh */}
              <span aria-hidden="true" className="absolute -bottom-1.5 left-8 h-3 w-3 rotate-45 border-b border-r border-white/15 bg-black" />

              <div className="flex items-center justify-between gap-3 border-b border-white/15 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  {(view === 'about' || view === 'form') && (
                    <button type="button" onClick={() => setView('menu')} aria-label="Back" className={`-m-2 p-2 text-white/60 hover:text-white ${focusRing}`}>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <p className={eyebrow}>{view === 'form' ? FORMS[kind].title : view === 'about' ? 'The Pops' : 'Sqysh'}</p>
                </div>
                <button type="button" onClick={close} aria-label="Close" className={`-m-2 p-2 text-white/60 hover:text-white ${focusRing}`}>
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="min-h-0 space-y-3 overflow-y-auto overscroll-contain p-4">
                {/* the whole line is read out at once; the typing is only for the eye */}
                <p id="sqysh-speech" className="sr-only">
                  {speech}
                </p>
                <p aria-hidden="true" className="min-h-10 font-lato text-sm leading-relaxed text-white">
                  {shown}
                  {!done && <span className="ml-0.5 -mb-0.5 inline-block h-4 w-px animate-pulse bg-blaze" />}
                </p>

                {done && view === 'menu' && (
                  <motion.div variants={after} initial="hidden" animate="show" className="space-y-2">
                    {[
                      { icon: Info, label: 'About the orchestra', onClick: () => setView('about') },
                      { icon: Heart, label: 'Share feedback', onClick: () => startForm('comment') },
                      { icon: Lightbulb, label: 'Request a feature', onClick: () => startForm('feature') },
                      { icon: MonitorSmartphone, label: 'Need a website?', onClick: () => startForm('website') }
                    ].map(({ icon: Icon, label, onClick }) => (
                      <motion.button key={label} variants={item} type="button" onClick={onClick} className={option}>
                        <Icon className="h-4 w-4 shrink-0 text-blaze-text" aria-hidden="true" />
                        {label}
                      </motion.button>
                    ))}
                  </motion.div>
                )}

                {done && view === 'about' && (
                  <motion.div variants={after} initial="hidden" animate="show" className="space-y-3">
                    <ul className="space-y-1 font-lato text-sm">
                      {ABOUT_LINKS.map((l) => (
                        <motion.li key={l.href} variants={item}>
                          <Link href={l.href} onClick={close} className={`text-blaze-text hover:underline ${focusRing}`}>
                            {l.label} <span aria-hidden="true">→</span>
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                    <motion.div variants={item}>
                      <Link href="/contact" onClick={close} className={option}>
                        <MessageCircle className="h-4 w-4 shrink-0 text-blaze-text" aria-hidden="true" />
                        Ask The Pops a question
                      </Link>
                    </motion.div>
                  </motion.div>
                )}

                {done && view === 'form' && (
                  <motion.form variants={after} initial="hidden" animate="show" onSubmit={submit} className="relative space-y-3">
                    {/* hidden from people, filled in by bots */}
                    <input
                      type="text"
                      name="website"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="absolute -left-96 h-px w-px overflow-hidden"
                    />
                    <motion.div variants={item}>
                      <label htmlFor="sqysh-message" className="sr-only">
                        {FORMS[kind].prompt}
                      </label>
                      <textarea
                        id="sqysh-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={4}
                        maxLength={3000}
                        required
                        autoFocus={hasMouse()}
                        className={`${field} resize-none`}
                      />
                    </motion.div>
                    <motion.div variants={item} className="space-y-1">
                      <label htmlFor="sqysh-email" className="block font-lato text-xs text-white/60">
                        {kind === 'website' ? 'Your email, so I can get back to you' : 'Your email, if you’d like a reply (optional)'}
                      </label>
                      <input
                        id="sqysh-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required={kind === 'website'}
                        className={field}
                      />
                    </motion.div>
                    {kind === 'website' && (
                      <motion.a
                        variants={item}
                        href={sqyshSite('sqysh_widget')}
                        target="_blank"
                        rel="noopener"
                        className={`block font-lato text-xs text-blaze-text hover:underline ${focusRing}`}
                      >
                        See my work at sqysh.com <span aria-hidden="true">→</span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </motion.a>
                    )}
                    {error && (
                      <p role="alert" className="font-lato text-xs text-red-400">
                        {error}
                      </p>
                    )}
                    <motion.button
                      variants={item}
                      type="submit"
                      disabled={pending || !message.trim()}
                      className={`inline-flex w-full items-center justify-center gap-2 bg-blaze px-4 py-2.5 font-changa text-xs uppercase tracking-[0.2em] text-white hover:bg-blazehover disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                    >
                      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Send className="h-3.5 w-3.5" aria-hidden="true" />}
                      {pending ? 'Sending' : 'Send to Sqysh'}
                    </motion.button>
                  </motion.form>
                )}

                {done && view === 'sent' && (
                  <motion.div variants={after} initial="hidden" animate="show" role="status">
                    <motion.button
                      variants={item}
                      type="button"
                      onClick={() => setView('menu')}
                      className={`font-changa text-[11px] uppercase tracking-[0.25em] text-white/60 hover:text-blaze-text ${focusRing}`}
                    >
                      Back to start
                    </motion.button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* no room for him above the keyboard; he's back when it closes */}
        <div ref={mascotRef} className={keyboard.inset ? 'hidden' : 'pointer-events-auto'}>
          <SqyshMascot
            size={open ? 72 : 52}
            onBoop={() => (open ? close() : setOpen(true))}
            talking={open && !done}
            palette={POPS_SQYSH}
            label={open ? 'Close Sqysh' : 'Feedback and help from Sqysh'}
            expanded={open}
          />
        </div>
      </div>
    </>
  )
}
