import { Check } from 'lucide-react'
import type { pageCopy } from '@/app/lib/page-content/copy'

type Copy = ReturnType<typeof pageCopy>

/** Shown after the application is sent, with a way to start another. */
export function CampSuccess({ t, onReset }: { t: Copy['t']; onReset: () => void }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center text-center gap-5 px-5 990:px-8 py-20">
      <div className="w-12 h-12 border border-blaze/30 bg-blaze/10 flex items-center justify-center" aria-hidden="true">
        <Check className="w-6 h-6 text-blaze-text" />
      </div>

      <h2 className="font-changa text-2xl 760:text-3xl text-white">{t('camp_success_heading')}</h2>
      <p className="font-lato text-base text-white/80 max-w-md leading-relaxed">{t('camp_success_body')}</p>

      <button
        type="button"
        onClick={onReset}
        className="font-lato text-sm text-white/50 hover:text-white/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
      >
        {t('camp_success_reset')}
      </button>
    </div>
  )
}
