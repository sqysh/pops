import Link from 'next/link'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/concerts'

/** What /concerts shows while the season isn't announced: switched off in Settings, or taken offline in Studio. */
export function ComingSoon({ content }: { content?: unknown }) {
  const { t } = pageCopy(content, pageContent)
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
