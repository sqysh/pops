'use client'

import Link from 'next/link'
import { ChevronUp } from 'lucide-react'
import type { pageCopy } from '@/lib/page-content/copy'
import { sqyshSite } from '@/lib/constants/sqysh'

type Copy = ReturnType<typeof pageCopy>['t']

/** The bottom line: copyright, who built the site, and back to top. */
export function FooterCredits({ t }: { t: Copy }) {
  return (
    <>
      {/* ── Tier 3 — Credits ───────────────────────────────────────────── */}
      <div className="px-4 990:px-0 py-4">
        <div className="max-w-[320px] 430:max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 1590:max-w-300 mx-auto flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
          <p className="font-changa text-[10px] 480:text-[12px] uppercase tracking-widest text-white/60 text-center 480:text-left">
            <small>{t('footer_copyright', { year: new Date().getFullYear() })}</small>
          </p>
          <div className="flex items-center gap-4">
            <Link
              href={sqyshSite('client_footer')}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
            >
              <span className="font-lato text-xs text-white/60 group-hover:text-white/60 transition-colors">
                {t('footer_built_by_label')}
              </span>
              <span className="sqysh-gradient text-xs font-bold font-mono">{t('footer_built_by_name')}</span>
              <span className="sr-only"> {t('footer_new_tab_note')}</span>
            </Link>
            <div className="w-px h-3 bg-white/10" aria-hidden="true" />
            <button
              type="button"
              aria-label={t('footer_back_to_top_label')}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze p-1"
            >
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
