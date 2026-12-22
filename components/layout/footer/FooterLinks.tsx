'use client'

import Link from 'next/link'
import { Phone, MapPin, Mail, ArrowRight } from 'lucide-react'
import { LinkSpinner } from '@/components/common/LinkBody'
import type { pageCopy } from '@/lib/page-content/copy'
import type { ShownFooterColumn } from '@/lib/studio/menus'

type Copy = ReturnType<typeof pageCopy>['t']

/** The footer's columns: contact, then the link columns from Studio (the site footer). */
export function FooterLinks({ t, columns }: { t: Copy; columns: ShownFooterColumn[] }) {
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
            {/* The link columns, from Studio (the site footer) */}
            {columns.map((column, c) => (
              <nav key={c} aria-label={column.title || t('footer_quick_links_label')} className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-px bg-blaze shrink-0" aria-hidden="true" />
                  <span className="font-changa text-[9px] uppercase tracking-[0.3em] text-blaze-text">{column.title}</span>
                </div>
                <ul role="list" className="flex flex-col gap-2.5">
                  {column.links.map((link, i) => (
                    <li key={i} className="flex items-center gap-2 group">
                      <ArrowRight
                        className={`w-2.5 h-2.5 transition-colors shrink-0 ${link.gold ? 'text-gold/60 group-hover:text-gold' : 'text-blaze/40 group-hover:text-blaze'}`}
                        aria-hidden="true"
                      />
                      <Link
                        href={link.href}
                        target={link.external ? '_blank' : undefined}
                        rel={link.external ? 'noopener noreferrer' : undefined}
                        className={`relative font-lato text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze ${
                          link.gold ? 'text-gold hover:text-gold-light' : 'text-white/60 hover:text-white'
                        }`}
                      >
                        {link.label}
                        {link.external && <span className="sr-only"> (opens in a new tab)</span>}
                        <LinkSpinner className="w-3 h-3 text-white/70" floatClass="absolute -right-5 top-1/2 -translate-y-1/2" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
