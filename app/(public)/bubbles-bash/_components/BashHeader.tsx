'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { LayoutDashboard, Pause, Play } from 'lucide-react'
import Picture from '@/components/common/Picture'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/bubbles-bash'
import { GOLD_BUTTON } from './gold'
import { ticketUrlFrom } from './links'

const STAFF_ROLES = ['ADMIN', 'CONDUCTOR', 'SUPER_USER']

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black'

const NAV_LINK = `whitespace-nowrap rounded-sm font-changa text-base uppercase tracking-[0.18em] text-white/80 transition-colors hover:text-gold-light ${FOCUS}`

interface BashHeaderProps {
  content: unknown
  paused: boolean
  onTogglePaused: () => void
}

/** Stays at the top while scrolling: way back to the main site, the page sections, tickets and the animation switch. */
export function BashHeader({ content, paused, onTogglePaused }: BashHeaderProps) {
  const { data: session } = useSession()
  const isStaff = !!session?.user?.role && STAFF_ROLES.includes(session.user.role)

  const { t } = pageCopy(content, pageContent)
  const ticketUrl = ticketUrlFrom(t)

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-gold/20 bg-black/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
        <Link href="/" aria-label={t('bash_sr_home_link')} className={`shrink-0 rounded-sm ${FOCUS}`}>
          <Picture src="/images/logo-2.png" alt={t('bash_logo_alt')} className="h-10 w-auto sm:h-14" priority />
        </Link>

        <nav aria-label={t('bash_sr_nav')} className="flex items-center gap-4 lg:gap-6 xl:gap-8">
          <Link href="/" className={`${NAV_LINK} hidden lg:inline`}>
            {t('bash_nav_home')}
          </Link>
          <a href="#details" className={`${NAV_LINK} hidden xl:inline`}>
            {t('bash_nav_details')}
          </a>
          <a href="#tickets" className={`${NAV_LINK} hidden xl:inline`}>
            {t('bash_nav_tickets')}
          </a>
          <a href="#support" className={`${NAV_LINK} hidden lg:inline`}>
            {t('bash_nav_sponsor')}
          </a>

          {ticketUrl && (
            <a
              href={ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${GOLD_BUTTON} rounded-full! whitespace-nowrap px-5 py-2 font-changa text-base uppercase tracking-widest`}
            >
              {t('bash_ticket_button')}
              <span className="sr-only"> {t('bash_sr_new_tab')}</span>
            </a>
          )}

          <span aria-hidden="true" className="hidden h-6 w-px bg-white/20 lg:block" />

          <button
            type="button"
            onClick={onTogglePaused}
            aria-pressed={paused}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/30 px-3 py-2 font-changa text-sm uppercase tracking-widest text-white/80 transition-colors hover:border-gold hover:text-gold-light ${FOCUS}`}
          >
            {paused ? (
              <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">{paused ? t('bash_play_label') : t('bash_pause_label')}</span>
            <span className="sr-only lg:hidden">{paused ? t('bash_play_label') : t('bash_pause_label')}</span>
          </button>

          {isStaff && (
            <Link
              href="/admin/dashboard"
              aria-label={t('bash_staff_dashboard')}
              className={`inline-flex items-center gap-2 rounded-full border border-gold/60 px-3 py-2 font-changa text-sm uppercase tracking-widest text-gold-light transition-colors hover:bg-gold/20 ${FOCUS}`}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">{t('bash_staff_dashboard')}</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
