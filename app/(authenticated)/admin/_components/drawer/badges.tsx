'use client'

/* Coloured status badges and callouts, in one shared set of tones. */

export type Tone = 'neutral' | 'emerald' | 'amber' | 'orange' | 'red'

/**
 * One source of colour truth for every drawer. Badges, callouts and action
 * buttons all read from here, so a tone means the same thing wherever it
 * appears and there is one place to change it.
 */
export const TONES: Record<
  Tone,
  { dot: string; pill: string; panel: string; heading: string; body: string; icon: string; button: string }
> = {
  neutral: {
    dot: 'bg-neutral-400',
    pill: 'text-neutral-700 bg-neutral-100 ring-neutral-300',
    panel: 'border-neutral-200 bg-neutral-50',
    heading: 'text-neutral-900',
    body: 'text-neutral-700',
    icon: 'text-neutral-500',
    button: 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
  },
  emerald: {
    dot: 'bg-emerald-500',
    pill: 'text-emerald-700 bg-emerald-50 ring-emerald-200',
    panel: 'border-emerald-200 bg-emerald-50',
    heading: 'text-emerald-900',
    body: 'text-emerald-800',
    icon: 'text-emerald-600',
    button: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
  },
  amber: {
    dot: 'bg-amber-500',
    pill: 'text-amber-800 bg-amber-50 ring-amber-200',
    panel: 'border-amber-200 bg-amber-50',
    heading: 'text-amber-900',
    body: 'text-amber-800',
    icon: 'text-amber-600',
    button: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
  },
  orange: {
    dot: 'bg-orange-500',
    pill: 'text-orange-800 bg-orange-50 ring-orange-200',
    panel: 'border-orange-200 bg-orange-50',
    heading: 'text-orange-900',
    body: 'text-orange-800',
    icon: 'text-orange-600',
    button: 'border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100'
  },
  red: {
    dot: 'bg-red-500',
    pill: 'text-red-700 bg-red-50 ring-red-200',
    panel: 'border-red-200 bg-red-50',
    heading: 'text-red-900',
    body: 'text-red-800',
    icon: 'text-red-600',
    button: 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
  }
}

export const StatusBadge = ({ tone = 'neutral', children }: { tone?: Tone; children: React.ReactNode }) => (
  <span className={`inline-flex items-center gap-1.5 text-xs font-medium rounded-full ring-1 px-2 py-0.5 ${TONES[tone].pill}`}>
    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${TONES[tone].dot}`} aria-hidden="true" />
    {children}
  </span>
)

export const Callout = ({
  tone = 'neutral',
  icon: Icon,
  title,
  children
}: {
  tone?: Tone
  icon?: React.ElementType
  title?: string
  children: React.ReactNode
}) => (
  <div className={`flex items-start gap-3 px-3 py-3 border ${TONES[tone].panel}`}>
    {Icon && <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${TONES[tone].icon}`} aria-hidden="true" />}
    <div className="flex flex-col gap-1 min-w-0">
      {title && <span className={`font-semibold ${TONES[tone].heading}`}>{title}</span>}
      <span className={`leading-relaxed ${TONES[tone].body}`}>{children}</span>
    </div>
  </div>
)
