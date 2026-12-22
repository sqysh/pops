'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { Heart, X } from 'lucide-react'

import { LinkSpinner } from '@/components/common/LinkBody'
import { getNavigationLinks } from '@/lib/utils/navigation.utils'
import type { ShownHeaderItem } from '@/lib/studio/menus'
import Picture from '@/components/common/Picture'
import { useAppStore } from '@/stores/useAppStore'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/navigation'
import useSitePath from '@/lib/hooks/useSitePath'

/**
 * Every link in the menu has to be on screen at once, so a row's height follows the
 * height of the screen: short screens get tight rows, tall ones keep roomy rows.
 */
const ROW =
  'flex items-center gap-2 py-[clamp(0.2rem,1.1dvh,0.7rem)] px-2 font-changa tracking-wide uppercase text-[clamp(0.8125rem,1.7dvh,0.9375rem)] leading-tight transition-colors duration-200 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset'

interface NavigationDrawerProps {
  /** The header menu from Studio (the site header), as visitors see it now. */
  menu: ShownHeaderItem[]
  navContent?: unknown
}

const NavigationDrawer = ({ menu, navContent = [] }: NavigationDrawerProps) => {
  const path = useSitePath()
  const navigationDrawerOpen = useAppStore((s) => s.navigationDrawerOpen)
  const closeDrawer = useAppStore((s) => s.closeNavigationDrawer)

  const overlayRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Keyboard: focus moves into the menu when it opens, Tab stays inside it, Escape closes it,
  // and focus goes back to the button that opened it.
  useEffect(() => {
    if (!navigationDrawerOpen) return

    const opener = document.activeElement as HTMLElement | null
    closeButtonRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = overlayRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      opener?.focus?.()
    }
  }, [navigationDrawerOpen, closeDrawer])

  // the menu stays open while a page loads, so its spinner shows, and closes once the new page arrives
  useEffect(() => {
    closeDrawer()
  }, [path, closeDrawer])
  const { t } = pageCopy(navContent, pageContent)
  const navLinks = getNavigationLinks(path, menu)

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className={`${
          navigationDrawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        } fixed inset-0 z-99 bg-black/70 backdrop-blur-sm transition-opacity duration-500`}
      />

      {/* Panel */}
      <div
        ref={overlayRef}
        // closed, it sits off screen: inert keeps its links out of the Tab order and away from screen readers
        inert={!navigationDrawerOpen}
        role="dialog"
        aria-modal="true"
        aria-label={t('nav_drawer_label')}
        className={`${
          navigationDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        } duration-500 ease-in-out no-scrollbar fixed top-0 right-0 z-100 h-dvh w-full sm:w-md bg-black border-l border-white/10 overflow-y-auto transition-transform flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-[clamp(0.5rem,1.8dvh,1.5rem)] border-b border-white/10">
          <Link
            href="/"
            onClick={closeDrawer}
            aria-label={t('nav_drawer_logo_label')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
          >
            <Picture
              src="/images/logo-2.png"
              alt={t('nav_drawer_logo_alt')}
              width={120}
              height={44}
              priority
              className="w-[clamp(4rem,10dvh,6rem)] h-auto"
              sizes="120px"
            />
          </Link>
          <button
            ref={closeButtonRef}
            onClick={closeDrawer}
            aria-label={t('nav_drawer_close_label')}
            className="w-9 h-9 flex items-center justify-center border border-white/10 hover:border-white/30 text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Content */}
        <nav
          aria-label={t('nav_drawer_nav_label')}
          className="flex-1 px-4 py-[clamp(0.35rem,1.6dvh,1.5rem)] flex flex-col gap-y-[clamp(0.35rem,1.6dvh,1.5rem)]"
        >
          {/* Top level links */}
          <ul role="list" className="grid grid-cols-2 gap-x-2">
            {navLinks
              .filter((link) => !link.links?.length)
              .map((link, i) => (
                <li key={i}>
                  <Link
                    onClick={link.active ? closeDrawer : undefined}
                    href={link.linkKey}
                    target={link.isExternal ? '_blank' : undefined}
                    rel={link.isExternal ? 'noopener noreferrer' : undefined}
                    className={`${ROW} ${link.gold ? 'text-gold' : link.active ? 'text-blaze-text' : 'text-white'}`}
                  >
                    {link.active && <span className="w-1 h-1 rounded-full bg-blaze shrink-0" aria-hidden="true" />}
                    {link.textKey}
                    {link.isExternal && <span className="sr-only"> (opens in a new tab)</span>}
                    <LinkSpinner className="ml-auto w-4 h-4 text-white/70" />
                  </Link>
                </li>
              ))}
          </ul>

          <div className="w-full h-px bg-white/10" aria-hidden="true" />

          {/* Links with children */}
          <div className="columns-2 gap-x-2">
            {navLinks
              .filter((link) => link.links?.length)
              .map((link, i) => (
                <div key={i} className="break-inside-avoid pb-[clamp(0.35rem,1.6dvh,1.25rem)]">
                  <div className="flex items-center gap-2 mb-[clamp(0.1rem,0.6dvh,0.5rem)] px-2">
                    <div className="w-3 h-px bg-blaze shrink-0" aria-hidden="true" />
                    <p className="text-sm font-mono tracking-[0.2em] uppercase text-white/50">{link.textKey}</p>
                  </div>
                  <ul role="list" className="flex flex-col">
                    {link.links?.map((obj, j) => (
                      <li key={j}>
                        <Link
                          onClick={obj.active ? closeDrawer : undefined}
                          href={obj.linkKey}
                          target={obj.isExternal ? '_blank' : undefined}
                          rel={obj.isExternal ? 'noopener noreferrer' : undefined}
                          className={`${ROW} ${obj.active ? 'text-blaze-text' : 'text-white/80'}`}
                        >
                          {obj.active && <span className="w-1 h-1 rounded-full bg-blaze shrink-0" aria-hidden="true" />}
                          {obj.textKey}
                          {obj.isExternal && <span className="sr-only"> (opens in a new tab)</span>}
                          <LinkSpinner className="ml-auto w-4 h-4 text-white/70" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        </nav>

        {/* Footer */}
        <div className="sticky bottom-0 px-4 py-[clamp(0.5rem,1.8dvh,1.25rem)] border-t border-white/10 bg-black flex flex-col gap-[clamp(0.25rem,1dvh,0.75rem)]">
          <Link
            href="/donate"
            rel="noopener noreferrer"
            onClick={closeDrawer}
            aria-label={t('nav_drawer_donate_label')}
            className="group flex items-center justify-center gap-2 border border-white/20 hover:border-white/50 text-white/70 hover:text-white font-changa uppercase tracking-widest text-sm py-[clamp(0.5rem,1.6dvh,0.875rem)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <span>{t('nav_drawer_donate_button')}</span>
            <Heart className="w-3.5 h-3.5 shrink-0 group-hover:scale-110 transition-transform" aria-hidden="true" />
          </Link>
          <p className="text-white/80 text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-center [@media(max-height:760px)]:hidden">
            {t('nav_drawer_org_name')}
          </p>
        </div>
      </div>
    </>
  )
}

export default NavigationDrawer
