'use client'

import Link from 'next/link'
import { Phone, MapPin, Mail, ArrowRight } from 'lucide-react'
import { LinkSpinner } from '@/components/common/LinkBody'
import type { pageCopy } from '@/app/lib/page-content/copy'

type Copy = ReturnType<typeof pageCopy>['t']

/** The link columns: contact, quick links, the season and getting involved. */
export function FooterLinks({
  t,
  footerLinks,
  footerLinksSeason,
  footerLinksGetInvolved,
  bubblesBashTitle
}: {
  t: Copy
  footerLinks: { text: string; href: string }[]
  footerLinksSeason: { text: string; href: string }[]
  footerLinksGetInvolved: { text: string; href: string }[]
  bubblesBashTitle?: string | null
}) {
  return (
    <>
      {/* ── Tier 2 — Links ─────────────────────────────────────────────── */}
      <div className="relative border-b border-white/10">
        {/* Dot grid */}
        <div
          className="absolute z-100 inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px'
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-[320px] 430:max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 1590:max-w-300 mx-auto px-4 990:px-0 py-12 760:py-16">
          <div className="grid grid-cols-1 760:grid-cols-2 990:grid-cols-4 gap-8 760:gap-10">
            {/* Contact */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-px bg-blaze shrink-0" aria-hidden="true" />
                <span className="font-changa text-[9px] uppercase tracking-[0.3em] text-blaze-text">
                  {t('footer_contact_title')}
                </span>
              </div>
              <ul className="flex flex-col gap-3" aria-label={t('footer_contact_list_label')}>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-blaze shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="font-lato text-sm text-white/60 leading-relaxed">{t('footer_contact_line2')}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-blaze shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:${t('footer_contact_line3').replace(/\D/g, '')}`}
                    className="font-lato text-sm text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
                  >
                    {t('footer_contact_line3')}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-blaze shrink-0" aria-hidden="true" />
                  <a
                    href={`mailto:${t('footer_contact_line1')}`}
                    className="font-lato text-sm text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
                  >
                    {t('footer_contact_line1')}
                  </a>
                </li>
              </ul>
            </div>
            {/* Quick links */}
            <nav aria-label={t('footer_quick_links_label')} className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-px bg-blaze shrink-0" aria-hidden="true" />
                <span className="font-changa text-[9px] uppercase tracking-[0.3em] text-blaze-text">
                  {t('footer_quick_links_title')}
                </span>
              </div>
              <ul role="list" className="flex flex-col gap-2.5">
                {footerLinks.map(({ text, href }, i) => (
                  <li key={i} className="flex items-center gap-2 group">
                    <ArrowRight
                      className="w-2.5 h-2.5 text-blaze/40 group-hover:text-blaze transition-colors shrink-0"
                      aria-hidden="true"
                    />
                    <Link
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="relative font-lato text-sm text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
                    >
                      {text}
                      <LinkSpinner className="w-3 h-3 text-white/70" floatClass="absolute -right-5 top-1/2 -translate-y-1/2" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* Season */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-px bg-blaze shrink-0" aria-hidden="true" />
                <span className="font-changa text-[9px] uppercase tracking-[0.3em] text-blaze-text">
                  {t('footer_season_title')}
                </span>
              </div>
              <ul className="flex flex-col gap-2.5">
                {footerLinksSeason.map(({ text, href }) => (
                  <li key={text} className="flex items-center gap-2 group">
                    <ArrowRight
                      className="w-2.5 h-2.5 text-blaze/40 group-hover:text-blaze transition-colors shrink-0"
                      aria-hidden="true"
                    />
                    <Link
                      href={href}
                      className="relative font-lato text-sm text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
                    >
                      {text}
                      <LinkSpinner className="w-3 h-3 text-white/70" floatClass="absolute -right-5 top-1/2 -translate-y-1/2" />
                    </Link>
                  </li>
                ))}
                {bubblesBashTitle && (
                  <li className="flex items-center gap-2 group">
                    <ArrowRight
                      className="w-2.5 h-2.5 text-gold/60 group-hover:text-gold transition-colors shrink-0"
                      aria-hidden="true"
                    />
                    <Link
                      href="/bubbles-bash"
                      className="relative font-lato text-sm text-gold hover:text-gold-light transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
                    >
                      {bubblesBashTitle}
                      <LinkSpinner className="w-3 h-3 text-white/70" floatClass="absolute -right-5 top-1/2 -translate-y-1/2" />
                    </Link>
                  </li>
                )}
              </ul>
            </div>
            {/* Get Involved */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-px bg-blaze shrink-0" aria-hidden="true" />
                <span className="font-changa text-[9px] uppercase tracking-[0.3em] text-blaze-text">
                  {t('footer_involved_title')}
                </span>
              </div>
              <ul className="flex flex-col gap-2.5">
                {footerLinksGetInvolved.map(({ text, href }) => (
                  <li key={text} className="flex items-center gap-2 group">
                    <ArrowRight
                      className="w-2.5 h-2.5 text-blaze/40 group-hover:text-blaze transition-colors shrink-0"
                      aria-hidden="true"
                    />
                    <Link
                      href={href}
                      className="relative font-lato text-sm text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
                    >
                      {text}
                      <LinkSpinner className="w-3 h-3 text-white/70" floatClass="absolute -right-5 top-1/2 -translate-y-1/2" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
