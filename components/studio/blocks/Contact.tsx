import { Phone } from 'lucide-react'
import { publicUrlProblem } from '@/lib/page-content/url'
import type { BlockContent } from '@/lib/studio/define'
import type { contact } from '@/lib/studio/blocks'
import { contactHref } from '@/lib/studio/links'
import { NEW_TAB } from '../gala'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof contact>

const GOLD_LINK =
  'text-gold hover:text-yellow-300 underline-offset-4 hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black'

/** Contact details. Each one becomes a link only when it is usable, and hides when it is blank. */
export function Contact({ block }: BlockProps) {
  const c = block.content as Content
  if (block.variant.layout === 'bar') return <QuestionsBar c={c} />

  const website = contactHref('website', c.website)
  const phone = contactHref('phone', c.phone)
  const websiteOk = website && !publicUrlProblem(website)

  return (
    <>
      <p className="mt-20 text-center font-changa text-2xl text-gold">{c.closing}</p>

      {(c.website || c.phone) && (
        <section aria-label="Contact" className="mt-16 text-center">
          <p className="flex flex-col sm:flex-row items-center justify-center gap-x-4 gap-y-2 text-lg font-semibold">
            {c.website &&
              (websiteOk ? (
                <a href={website} target="_blank" rel="noopener noreferrer" className={GOLD_LINK}>
                  {c.website}
                  <span className="sr-only"> {NEW_TAB}</span>
                </a>
              ) : (
                <span className="text-gold">{c.website}</span>
              ))}
            {c.website && c.phone && (
              <span aria-hidden="true" className="hidden sm:inline text-gold/60">
                |
              </span>
            )}
            {c.phone &&
              (phone ? (
                <a href={phone} className={GOLD_LINK}>
                  {c.phone}
                </a>
              ) : (
                <span className="text-gold">{c.phone}</span>
              ))}
          </p>
        </section>
      )}
    </>
  )
}

/** The slim "Questions?" bar with a call button, from the Donate page. */
function QuestionsBar({ c }: { c: Content }) {
  const phone = contactHref('phone', c.phone)
  return (
    <section className="border-t border-border-dark bg-surface-dark/30 px-6 py-10 760:py-12">
      <div className="max-w-5xl mx-auto px-6 flex flex-col 760:flex-row 760:items-center 760:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-mono uppercase tracking-[0.2em] text-primary-dark">{c.closing}</span>
          {c.body && <p className="font-lato text-text-dark/90 text-sm">{c.body}</p>}
        </div>
        {c.phone && (
          <div className="flex flex-col 480:flex-row gap-3">
            <a
              href={phone ?? undefined}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-border-dark text-sm font-mono uppercase tracking-widest text-muted-dark hover:text-text-dark hover:border-muted-dark/40 transition-colors"
            >
              <Phone className="w-3 h-3" />
              {c.phone}
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
