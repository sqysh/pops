'use client'

import { useEffect, useRef } from 'react'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/bubbles-bash'
import { GOLD_BUTTON, GOLD_OUTLINE_BUTTON, GOLD_TEXT } from './gold'
import { ticketUrlFrom } from './links'

/** The full-screen video hero: event name and date, with the two things a visitor most likely came to do. */
export function BashHero({ content, paused }: { content: unknown; paused: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (paused) video.pause()
    else video.play().catch(() => {})
  }, [paused])

  const { t } = pageCopy(content, pageContent)
  const title = t('bash_title')
  const date = t('bash_date')
  const ticketUrl = ticketUrlFrom(t)

  return (
    <>
      {/* HERO SECTION */}
      <section
        aria-labelledby="hero-heading"
        className="relative h-screen w-full overflow-hidden flex items-center justify-center"
      >
        {/* Video Background */}
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="fixed inset-0 object-cover object-center h-full w-full"
        >
          <source src="/videos/bubbles.mp4" type="video/mp4" />
        </video>

        {/* Black Overlay */}
        <div className="fixed inset-0 bg-black/60" aria-hidden="true" />

        <div className="relative z-10 flex flex-col items-center gap-10 px-6 pt-24 text-center">
          <div aria-hidden="true">
            <p className={`font-changa text-6xl sm:text-8xl 2xl:text-9xl font-bold mb-4 ${GOLD_TEXT}`}>{title}</p>
            <p className="text-xl sm:text-3xl tracking-[0.2em] uppercase text-gold">{date}</p>
          </div>

          <div className="flex flex-col items-center gap-4 sm:flex-row">
            {ticketUrl && (
              <a
                href={ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${GOLD_BUTTON} px-8 py-4 font-changa text-lg uppercase tracking-widest sm:text-xl`}
              >
                {t('bash_ticket_button')}
                <span className="sr-only"> {t('bash_sr_new_tab')}</span>
              </a>
            )}
            <a
              href="#support"
              className={`${GOLD_OUTLINE_BUTTON} px-8 py-4 font-changa text-lg uppercase tracking-widest sm:text-xl`}
            >
              {t('bash_hero_sponsor_button')}
            </a>
          </div>
        </div>

        {/* sr-only heading for screen readers */}
        <h1 id="hero-heading" className="sr-only">
          {t('bash_sr_heading', { title })}
        </h1>

        {/* Scroll Indicator */}
        <button
          type="button"
          aria-label={t('bash_sr_scroll_button')}
          className="animate-bash-fade-in motion-reduce:animate-none absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 cursor-pointer z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-md"
          onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
        >
          <p
            className="animate-bash-pulse motion-reduce:animate-none opacity-50 [--dur:2s] text-sm tracking-widest uppercase hidden sm:block text-gold [text-shadow:0_0_10px_rgba(212,175,55,0.5)] font-semibold"
            aria-hidden="true"
          >
            {t('bash_scroll_label')}
          </p>

          <div className="relative animate-bash-float motion-reduce:animate-none [--dy:10px] [--dur:1.5s]" aria-hidden="true">
            <div className="w-7 h-11 border-2 rounded-full flex justify-center pt-2 border-gold shadow-[0_0_15px_rgba(212,175,55,0.4)]">
              <div className="animate-bash-float-fade motion-reduce:animate-none [--dy:12px] [--o-mid:0] [--dur:1.5s] w-1 h-3 rounded-full bg-[linear-gradient(to_bottom,#f4d03f,#d4af37)] shadow-[0_0_8px_rgba(212,175,55,0.6)]" />
            </div>
          </div>
        </button>
      </section>
    </>
  )
}
