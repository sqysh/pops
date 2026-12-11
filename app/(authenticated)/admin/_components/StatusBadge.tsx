import { TONES, type Tone } from './tones'

/** A small coloured pill with a dot, for a status like Live, Draft or Admitted. */
export const StatusBadge = ({ tone = 'neutral', children }: { tone?: Tone; children: React.ReactNode }) => (
  <span
    className={`inline-flex items-center gap-1.5 shrink-0 text-xs font-medium rounded-full ring-1 px-2 py-0.5 ${TONES[tone].pill}`}
  >
    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${TONES[tone].dot}`} aria-hidden="true" />
    {children}
  </span>
)
