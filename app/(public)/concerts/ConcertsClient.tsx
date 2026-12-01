'use client'

import Link from 'next/link'
import { CueBoxEvent, CueBoxEventInstance } from '@/app/types/cuebox.types'
import { SiteSetting } from '@prisma/client'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { ArrowRightIcon } from 'lucide-react'
import { ConcertCard } from './_components/ConcertCard'
import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import { pageCopy } from '@/app/lib/page-content/copy'
import { publicUrlProblem } from '@/app/lib/page-content/url'
import { pageContent } from '@/app/lib/constants/page-content/concerts'

type Props = {
  events: CueBoxEvent[]
  instances: any[]
  loadFailed: boolean
  concertsPageLive: SiteSetting['value']
  content: unknown
}

export default function ConcertsClient({ events, instances, loadFailed, concertsPageLive, content }: Props) {
  const { t, list } = pageCopy(content, pageContent)
  const searchParams = useSearchParams()
  const concertName = searchParams.get('ref')
  const cardRefs = useRef<Record<string, HTMLElement | null>>({})

  const instancesByEvent = instances.reduce<Record<string, CueBoxEventInstance[]>>((acc, inst) => {
    if (!acc[inst.eventId]) acc[inst.eventId] = []
    acc[inst.eventId].push(inst)
    return acc
  }, {})

  useEffect(() => {
    if (!concertName) return

    const target = cardRefs.current[concertName]
    if (target) {
      const timer = setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [concertName])

  const phone = t('concerts_footer_phone')
  // only a real public link gets a button; blank, malformed or admin-only links show none
  const packagesUrl = publicUrlProblem(t('concerts_intro_button_url')) ? '' : t('concerts_intro_button_url')

  if (!concertsPageLive) {
    return (
      <main
        id="main-content"
        className="min-h-[calc(100svh-1080px)] bg-black text-white flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="relative z-10 flex flex-col items-center gap-6 max-w-lg">
          <p className="font-mono text-sm tracking-[0.3em] uppercase text-blaze-text">{t('concerts_soon_eyebrow')}</p>
          <h1 className="font-changa text-6xl sm:text-7xl font-bold text-white leading-none">{t('concerts_soon_heading')}</h1>
          <div className="w-12 h-px bg-blaze" />
          <p className="font-lato text-white/60 text-sm leading-relaxed">{t('concerts_soon_message')}</p>
          <Link
            href="/"
            className="font-mono text-sm tracking-widest uppercase px-6 py-3 border border-white/20 text-white/60 hover:border-blaze hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze-text focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            {t('concerts_soon_button')}
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main id="main-content" className="min-h-screen bg-bg-dark text-text-dark">
      <CompactPageHero
        homeLabel={t('concerts_hero_home_crumb')}
        breadcrumbLabel={t('concerts_sr_breadcrumb')}
        breadcrumb={t('concerts_hero_breadcrumb')}
        eyebrow={t('concerts_hero_overline')}
        heading={t('concerts_hero_title')}
        description={t('concerts_hero_description')}
      />

      {/* Ticket options */}
      <section aria-labelledby="concerts-intro-heading" className="max-w-5xl mx-auto px-4 760:px-6 pb-12 760:pb-16">
        <div className="flex flex-col gap-4 border border-white/10 bg-white/2 px-6 760:px-10 py-8 760:py-10">
          <div className="flex items-center gap-3">
            <div className="w-5 h-px bg-blaze shrink-0" aria-hidden="true" />
            <h2 id="concerts-intro-heading" className="font-changa text-2xl 760:text-3xl text-white leading-tight">
              {t('concerts_intro_heading')}
            </h2>
          </div>
          {list('concerts_intro_paragraphs').map((paragraph, i) => (
            <p key={i} className="font-lato text-white/80 text-sm 430:text-base leading-relaxed max-w-3xl">
              {paragraph}
            </p>
          ))}
          {packagesUrl && (
            <a
              href={packagesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group self-start mt-2 inline-flex items-center gap-2 bg-blaze hover:bg-blazehover text-white font-changa text-sm uppercase tracking-widest px-6 py-3 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              {t('concerts_intro_button')}
              <ArrowRightIcon className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              <span className="sr-only"> {t('concerts_sr_new_tab')}</span>
            </a>
          )}
        </div>
      </section>

      {/* Concert list */}
      {events.length > 0 ? (
        <div className="max-w-5xl mx-auto px-4 760:px-6">
          {events.map((event, i) => (
            <ConcertCard
              key={event.id}
              event={event}
              index={i}
              instances={instancesByEvent[event.id] ?? []}
              content={content}
              ref={(node: HTMLElement | null) => {
                cardRefs.current[event.name] = node
              }}
            />
          ))}
        </div>
      ) : loadFailed ? (
        <div role="status" className="flex flex-col items-center justify-center py-32 gap-4 text-center px-6">
          <p className="font-changa text-2xl text-white">{t('concerts_error_heading')}</p>
          <p className="font-lato text-base text-white/70 max-w-md">{t('concerts_error_message', { phone })}</p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-40 gap-4 text-center px-6">
          <p className="font-changa text-2xl text-white/60">{t('concerts_empty_heading')}</p>
          <p className="font-lato text-base text-white/60">{t('concerts_empty_message')}</p>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 760:px-12 990:px-16 py-5">
        <div className="max-w-5xl mx-auto px-4 760:px-6 flex flex-col 480:flex-row items-start 480:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-4 h-px bg-blaze shrink-0" aria-hidden="true" />
            <span className="font-changa text-[10px] uppercase tracking-[0.25em] text-white/60">
              {t('concerts_footer_label')}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="font-changa text-[10px] uppercase tracking-widest text-white/60 hover:text-white transition-colors"
            >
              {t('concerts_footer_home')}
            </Link>
            <Link
              href="/donate"
              className="font-changa text-[10px] uppercase tracking-widest text-white/60 hover:text-white transition-colors"
            >
              {t('concerts_footer_donate')}
            </Link>

            <a
              href={`tel:${phone.replace(/\D/g, '')}`}
              className="font-changa text-[10px] uppercase tracking-widest text-white/60 hover:text-white transition-colors"
            >
              {phone}
            </a>
          </div>
        </div>
      </footer>
    </main>
  )
}
