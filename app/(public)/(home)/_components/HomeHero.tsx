import { useEffect, useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { enter } from '@/lib/constants/motion'
import { ArrowRightIcon } from 'lucide-react'
import Link from 'next/link'
import Picture from '@/components/common/Picture'
import { LinkBody } from '@/components/common/LinkBody'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/home'
import { useMotionPaused } from '@/lib/hooks/useMotionPaused'

/** Wording in place of the home page's, from Studio's Hero block. A blank button label hides the button. */
export interface HomeHeroText {
  heading: string
  subheading: string
  button: { label: string; href: string }
}

export function HomeHero({ content, text }: { content?: unknown; text?: HomeHeroText }) {
  const shouldReduceMotion = useReducedMotion()
  const { paused } = useMotionPaused()

  // The poster paints first. The video (megabytes) only starts downloading once the page has finished
  // loading, so it never competes with what the visitor is waiting to see, and not at all when paused.
  const [pageLoaded, setPageLoaded] = useState(false)
  useEffect(() => {
    const ready = () => setPageLoaded(true)
    if (document.readyState === 'complete') {
      const id = window.setTimeout(ready, 200)
      return () => window.clearTimeout(id)
    }
    window.addEventListener('load', ready, { once: true })
    return () => window.removeEventListener('load', ready)
  }, [])
  const showVideo = pageLoaded && !paused
  // the video stays invisible until it is really playing, so the poster is the first (and largest) thing painted
  const [videoPlaying, setVideoPlaying] = useState(false)

  const { t } = pageCopy(content, pageContent)
  const heading = text?.heading ?? t('hero_heading')
  const button = text?.button ?? { label: t('hero_btnText'), href: '/concerts' }

  return (
    // visible in the page's HTML: fading the whole hero in from nothing hid it until the scripts had run
    <section
      aria-label={t('hero_section_label')}
      className="relative w-full min-h-200 h-dvh max-h-1000 overflow-hidden -mt-23.5 sm:-mt-28"
    >
      {/* Poster: always there, and for reduced-motion visitors it is all there is. It is the video's
          first frame, so the video fades in over an identical picture; if the video is re-cut, take
          frame 0 again (ffmpeg -i hero-web.mp4 -frames:v 1) and save it under a new name to beat caches.
          `sizes` is the width the 16:9 picture is drawn at once object-cover fills a taller screen. At 100vw a
          phone got a small copy stretched to fit, Chrome counts a stretched image as smaller than it looks,
          and the video took the largest-paint title from it seconds later (an 8.8s LCP on mobile) */}
      <Image
        src="/videos/hero-first-frame.webp"
        alt=""
        aria-hidden="true"
        fill
        priority
        fetchPriority="high"
        sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
        quality={60}
        className="object-cover"
      />

      {/* Background video, faded in over the poster once it is playing. It stops 2px short of the poster
          (under the bottom gradient, so nothing shows) so the poster stays the page's largest paint: a video
          the same size would take that title from it the moment its first frame arrives. */}
      {!shouldReduceMotion && (
        <video
          key={showVideo ? 'playing' : 'poster'}
          onPlaying={() => setVideoPlaying(true)}
          // a video ignores `bottom` and keeps its own 16:9 height, so the height is set outright;
          // without it the video stopped partway down tall screens and sat off-centre on wide ones
          className={`absolute inset-x-0 top-0 h-[calc(100%-2px)] w-full object-cover transition-opacity duration-700 ${
            videoPlaying ? 'opacity-100' : 'opacity-0'
          }`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        >
          {showVideo && (
            <>
              <source src="/videos/hero.webm" type="video/webm" />
              <source src="/videos/hero-web.mp4" type="video/mp4" />
            </>
          )}
        </video>
      )}

      {/* Overlay */}
      <div className="absolute inset-0 z-40 flex flex-col justify-end pb-16 430:pb-20 990:pb-28 px-4 990:px-12 xl:px-4">
        {/* Gradient behind text */}
        <div className="absolute inset-0" aria-hidden="true">
          {/* Main bottom gradient */}
          <div className="absolute inset-0 bg-linear-to-t from-black via-black/10 to-transparent" />
          {/* Left side gradient that bends it up */}
          <div className="absolute inset-0 bg-linear-to-r from-black/40 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 1590:max-w-7xl mx-auto w-full">
          {/* Logo */}
          <motion.div
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : enter()}
            className="mb-2"
          >
            <Link
              href="/"
              aria-label={t('hero_logo_link_label')}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-sm inline-block"
            >
              <Picture src="/images/logo-2.png" alt={t('hero_logo_alt')} className="w-54 h-auto" sizes="216px" priority />
            </Link>
          </motion.div>

          <motion.h1
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : enter(0.05)}
            className="font-changa text-white leading-none drop-shadow-2xl mb-0"
            style={{ fontSize: 'clamp(2.75rem, 6vw, 5.5rem)' }}
          >
            {heading}
          </motion.h1>

          <motion.p
            initial={{ y: 16 }}
            animate={{ y: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : enter(0.1)}
            className="font-changa leading-none mb-4"
            style={{ fontSize: 'clamp(1rem, 2.2vw, 1.75rem)' }}
          >
            <span className="sr-only">{heading}</span>
            <span aria-hidden="true" className="text-blaze-text uppercase tracking-[0.3em]">
              {text?.subheading ?? t('hero_subheading')}
            </span>
          </motion.p>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={shouldReduceMotion ? { duration: 0 } : enter(0.15)}
            className="w-16 h-px bg-blaze mb-4 430:mb-6 origin-left"
            aria-hidden="true"
          />

          {/* CTA */}
          {button.label && button.href && (
          <motion.div
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : enter(0.2)}
            className="flex flex-wrap items-center gap-3 430:gap-4"
          >
            <motion.div
              whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              className="inline-block"
            >
              <Link
                href={button.href}
                aria-label={text ? undefined : t('hero_concerts_link_label')}
                className="group inline-flex items-center gap-2 bg-blaze hover:bg-blazehover text-white font-changa uppercase tracking-widest transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black cursor-pointer"
                style={{
                  fontSize: 'clamp(0.65rem, 1.5vw, 0.875rem)',
                  padding: 'clamp(0.625rem, 1.5vw, 1rem) clamp(1.25rem, 3vw, 2rem)'
                }}
              >
                <LinkBody
                  iconAfter
                  icon={
                    <ArrowRightIcon
                      className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform"
                      aria-hidden="true"
                    />
                  }
                  spinnerClass="w-4 h-4 shrink-0"
                  label={<span>{button.label}</span>}
                />
              </Link>
            </motion.div>
          </motion.div>
          )}
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : enter(0.3)}
          className="absolute bottom-6 430:bottom-8 right-4 430:right-8 z-10 flex flex-col items-center gap-2"
          aria-hidden="true"
        >
          <span className="font-lato text-[16px] uppercase tracking-widest text-white/50">{t('hero_scroll_text')}</span>
          <motion.div
            animate={shouldReduceMotion ? {} : { y: [0, 6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-px h-8 bg-linear-to-b from-blaze to-transparent"
          />
        </motion.div>
      </div>
    </section>
  )
}
