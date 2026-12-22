'use client'

import type { BlockContent } from '@/lib/studio/define'
import type { eventHero } from '@/lib/studio/blocks'
import { longDate } from '@/lib/studio/format'
import { Ambient } from '../decor/Ambient'
import { StageBackground } from '../decor/StageBackground'
import { GOLD_BUTTON, GOLD_OUTLINE_BUTTON, GOLD_TEXT, NEW_TAB } from '../gala'
import { isExternal, type BlockProps } from '../types'

type Content = BlockContent<typeof eventHero>

/** The full-screen event opener: name and date over a looping video, with the two things a visitor most likely came to do. */
export function EventHero({ block }: BlockProps) {
  const c = block.content as Content
  const date = longDate(c.date)
  const background = block.variant.background
  const video = background === 'video' && c.video.src
  // glow and spotlights are drawn in the event's color, so they need no photo, video or darkening
  const drawn = background === 'glow' || background === 'spotlights'
  const cue = block.decor.scrollCue
  const buttons = [
    { link: c.primary, style: GOLD_BUTTON },
    { link: c.secondary, style: GOLD_OUTLINE_BUTTON }
  ].filter(({ link }) => link.label && link.href)

  return (
    // the negative margin slides the hero up under the site header, matching the header's height at each breakpoint (as CompactPageHero does)
    <section
      aria-labelledby={`${block.id}-heading`}
      className="relative h-screen w-full overflow-hidden flex items-center justify-center -mt-14 430:-mt-16 sm:-mt-20"
    >
      {drawn ? (
        <StageBackground kind={background} />
      ) : video ? (
        <video autoPlay loop muted playsInline aria-hidden="true" poster={c.video.poster || undefined} className="fixed inset-0 object-cover object-center h-full w-full">
          <source src={c.video.src} type="video/mp4" />
        </video>
      ) : (
        c.image.src && (
          // pinned to the viewport behind the whole page, like the video; next/image's fill mode positions against its parent instead
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.image.src} alt="" aria-hidden="true" className="fixed inset-0 object-cover object-center h-full w-full" />
        )
      )}

      {!drawn && <div className="fixed inset-0 bg-black/60" aria-hidden="true" />}
      <Ambient kind={block.decor.ambient} />

      <div className={`relative z-10 flex flex-col gap-10 px-6 pt-24 ${block.variant.align === 'left' ? 'items-start text-left w-full max-w-7xl' : 'items-center text-center'}`}>
        <div aria-hidden="true">
          <p className={`font-changa text-6xl sm:text-8xl 2xl:text-9xl font-bold mb-4 ${GOLD_TEXT}`}>{c.title}</p>
          {date && <p className="text-xl sm:text-3xl tracking-[0.2em] uppercase text-gold">{date}</p>}
          {c.subline && <p className="mt-3 text-lg sm:text-xl text-white/80">{c.subline}</p>}
        </div>

        {buttons.length > 0 && (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            {buttons.map(({ link, style }) => (
              <a
                key={link.label}
                href={link.href}
                {...(isExternal(link.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={`${style} px-8 py-4 font-changa text-lg uppercase tracking-widest sm:text-xl`}
              >
                {link.label}
                {isExternal(link.href) && <span className="sr-only"> {NEW_TAB}</span>}
              </a>
            ))}
          </div>
        )}
      </div>

      <h1 id={`${block.id}-heading`} className="sr-only">
        The Pops Orchestra {c.title}
      </h1>

      {cue && (
        <button
          type="button"
          aria-label="Scroll down to content"
          className="animate-bash-fade-in motion-reduce:animate-none absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 cursor-pointer z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
        >
          {cue.label && (
            <p
              className="animate-bash-pulse motion-reduce:animate-none opacity-50 [--dur:2s] text-sm tracking-widest uppercase hidden sm:block text-gold [text-shadow:0_0_10px_color-mix(in_srgb,var(--color-gold)_50%,transparent)] font-semibold"
              aria-hidden="true"
            >
              {cue.label}
            </p>
          )}
          <div className="relative animate-bash-float motion-reduce:animate-none [--dy:10px] [--dur:1.5s]" aria-hidden="true">
            <div className="w-7 h-11 border-2 rounded-full flex justify-center pt-2 border-gold shadow-[0_0_15px_color-mix(in_srgb,var(--color-gold)_40%,transparent)]">
              <div className="animate-bash-float-fade motion-reduce:animate-none [--dy:12px] [--o-mid:0] [--dur:1.5s] w-1 h-3 rounded-full bg-[linear-gradient(to_bottom,var(--color-gold-light),var(--color-gold))] shadow-[0_0_8px_color-mix(in_srgb,var(--color-gold)_60%,transparent)]" />
            </div>
          </div>
        </button>
      )}
    </section>
  )
}
