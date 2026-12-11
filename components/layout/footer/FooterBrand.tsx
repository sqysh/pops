'use client'

import Link from 'next/link'
import { Mail } from 'lucide-react'
import { FacebookIcon } from '@/public/data/home.data'
import Picture from '@/components/common/Picture'
import { FloatingParticles } from '../FloatingParticles'
import type { pageCopy } from '@/app/lib/page-content/copy'

type Copy = ReturnType<typeof pageCopy>['t']

/** The top band: logo, tagline, newsletter button and social links. */
export function FooterBrand({
  t,
  socialLinks
}: {
  t: Copy
  socialLinks: { icon: typeof FacebookIcon; url: string; platform: string }[]
}) {
  return (
    <>
      {/* ── Tier 1 — Brand ─────────────────────────────────────────────── */}
      <div className="relative border-b border-white/10">
        <FloatingParticles count={80} />

        {/* Decorative diagonal lines */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <svg width="100%" height="100%" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="0" y1="100%" x2="20%" y2="0" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            <line x1="10%" y1="100%" x2="30%" y2="0" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
            <line x1="70%" y1="100%" x2="90%" y2="0" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
            <line x1="80%" y1="100%" x2="100%" y2="0" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            {/* Red accent lines */}
            <line x1="45%" y1="100%" x2="55%" y2="0" stroke="rgba(220,38,38,0.06)" strokeWidth="1" />
            <line x1="48%" y1="100%" x2="52%" y2="0" stroke="rgba(220,38,38,0.04)" strokeWidth="1" />
          </svg>
        </div>

        <div className="relative max-w-[320px] 430:max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 1590:max-w-300 mx-auto px-4 990:px-0 py-14 760:py-20 flex flex-col items-center text-center gap-7">
          {/* Logo */}
          <Link
            href="/"
            aria-label={t('footer_logo_link_label')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <Picture
              src="/images/logo-2.png"
              alt={t('footer_logo_alt')}
              priority={false}
              className="h-full object-contain w-32 480:w-40 760:w-52"
            />
          </Link>

          {/* Tagline */}
          <p className="font-lato text-white/50 text-xs 480:text-sm 760:text-base leading-relaxed max-w-md">
            {t('footer_tagline_description')}
          </p>

          {/* Blaze divider */}
          <div className="flex items-center gap-4 w-full max-w-xs" aria-hidden="true">
            <div className="flex-1 h-px bg-white/10" />
            <div className="w-1.5 h-1.5 bg-blaze rotate-45 shrink-0" />
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Newsletter + Social */}
          <div className="flex flex-col items-center gap-4">
            <Link
              href="/subscribe"
              className="inline-flex items-center gap-2.5 px-5 py-3 w-full justify-center bg-blaze hover:bg-blazehover text-white font-changa text-[11px] uppercase tracking-widest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {t('footer_newsletter_link_text')}
            </Link>

            <div className="hidden 480:block w-px h-6 bg-white/10" aria-hidden="true" />

            <ul role="list" aria-label={t('footer_social_list_label')} className="flex items-center gap-2">
              {socialLinks.map(({ icon: Icon, url, platform }) => (
                <li key={platform}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('footer_social_link_label', { platform })}
                    className="w-9 h-9 border border-white/10 hover:border-blaze/50 hover:bg-blaze/5 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                  >
                    <Icon className="w-4 h-4 text-white/50 hover:text-white transition-colors" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}
