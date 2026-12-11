'use client'

import { TONES, type Tone } from '../tones'

/* A coloured callout box for a drawer, in the admin's shared tones. */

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
