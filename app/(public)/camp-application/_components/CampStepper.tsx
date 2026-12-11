import { Check } from 'lucide-react'
import { formSteps } from '@/app/lib/constants/camp-application.constants'
import type { pageCopy } from '@/app/lib/page-content/copy'

type Copy = ReturnType<typeof pageCopy>

/** The step indicator across the top of the form; finished steps can be clicked to go back to them. */
export function CampStepper({ step, t, onGoTo }: { step: number; t: Copy['t']; onGoTo: (step: number) => void }) {
  const stepLabel = (s: (typeof formSteps)[number]) => t(`camp_step_${s.id}_label`)
  return (
    <div className="border-b border-white/10 px-5 990:px-8 py-4">
      <div className="flex items-center max-w-sm mx-auto 990:mx-0" role="list" aria-label={t('camp_steps_list_label')}>
        {formSteps.map((s, i) => {
          const Icon = s.icon
          const done = step > s.id
          const active = step === s.id

          return (
            <div key={s.id} role="listitem" className={`flex items-center ${i < formSteps.length - 1 ? 'flex-1' : ''}`}>
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={() => step > s.id && onGoTo(s.id)}
                  disabled={step <= s.id}
                  aria-label={t(
                    done ? 'camp_step_status_completed' : active ? 'camp_step_status_current' : 'camp_step_status_upcoming',
                    { step: stepLabel(s) }
                  )}
                  aria-current={active ? 'step' : undefined}
                  className={`w-8 h-8 flex items-center justify-center border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-default ${
                    done ? 'bg-blaze border-blaze' : active ? 'border-blaze' : 'border-white/20'
                  }`}
                >
                  {done ? (
                    <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                  ) : (
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-blaze-text' : 'text-white/60'}`} aria-hidden="true" />
                  )}
                </button>

                <span
                  className={`text-sm font-mono uppercase tracking-wider ${
                    active ? 'text-white' : done ? 'text-blaze-text' : 'text-white/60'
                  }`}
                >
                  {stepLabel(s)}
                </span>
              </div>

              {i < formSteps.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`flex-1 h-px mx-2 mb-4 transition-all duration-500 ${step > s.id ? 'bg-blaze' : 'bg-white/10'}`}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
