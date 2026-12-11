import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { FormError } from '@/app/(public)/_components/form'
import { LAST_STEP } from '../_constants/camp-application.constants'
import type { pageCopy } from '@/app/lib/page-content/copy'

type Copy = ReturnType<typeof pageCopy>

interface Props {
  step: number
  submitting: boolean
  error: string | null
  t: Copy['t']
  onBack: () => void
  onNext: () => void
}

/** Back, Continue and Submit, with the form's error under them. */
export function CampFormNav({ step, submitting: isSubmitting, error, t, onBack: goBack, onNext: goNext }: Props) {
  return (
    <div className="border-t border-white/10 px-5 990:px-8 py-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        {step > 1 ? (
          <button
            type="button"
            onClick={goBack}
            className="flex items-center gap-2 px-4 py-2 text-[11px] font-mono tracking-[0.15em] uppercase text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            {t('camp_button_back')}
          </button>
        ) : (
          <div />
        )}

        {step < LAST_STEP ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-blaze hover:bg-blazehover text-white font-changa uppercase tracking-widest text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            {t('camp_button_continue')}
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={isSubmitting}
            aria-disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-blaze hover:bg-blazehover text-white font-changa uppercase tracking-widest text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            {isSubmitting ? (
              <>
                <div
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
                  aria-hidden="true"
                />
                <span>{t('camp_button_submitting')}</span>
              </>
            ) : (
              <>
                <span>{t('camp_button_submit')}</span>
                <Check className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        )}
      </div>

      <FormError error={error} />
    </div>
  )
}
