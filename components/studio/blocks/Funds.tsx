'use client'

import { ExternalLink } from 'lucide-react'
import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/lib/constants/motion'
import Picture from '@/components/common/Picture'
import type { BlockContent } from '@/lib/studio/define'
import type { funds } from '@/lib/studio/blocks'
import { isExternal, type BlockProps } from '../types'

type Content = BlockContent<typeof funds>

/**
 * The card colors a client can choose from. Each sets the label and prices, the
 * border and the button together, so a card always looks finished. (The original
 * page meant to do this, but its cards read the colors under different names.)
 */
const COLORS: Record<string, { text: string; border: string; button: string }> = {
  accent: { text: 'text-primary-dark', border: 'border-primary-dark/40 hover:border-primary-dark', button: 'bg-blaze hover:bg-blazehover text-white border border-blaze' },
  violet: { text: 'text-violet-400', border: 'border-violet-500/40 hover:border-violet-500', button: 'bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border border-violet-500/40' },
  sky: { text: 'text-sky-400', border: 'border-sky-500/40 hover:border-sky-500', button: 'bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-500/40' },
  amber: { text: 'text-amber-400', border: 'border-amber-500/40 hover:border-amber-500', button: 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/40' },
  emerald: { text: 'text-emerald-400', border: 'border-emerald-500/40 hover:border-emerald-500', button: 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/40' },
  neutral: { text: 'text-white/50', border: 'border-border-dark hover:border-white/20', button: 'bg-white/10 hover:bg-white/20 text-white border border-white/20' }
}

/** Ways to give: a card per fund, each with its own button. */
export function Funds({ block }: BlockProps) {
  const c = block.content as Content
  const headingId = `${block.id}-heading`

  return (
    <section aria-labelledby={c.heading ? headingId : undefined} className="max-w-5xl mx-auto px-4 760:px-6 py-12 760:py-16">
      {(c.eyebrow || c.heading || c.intro) && (
        <div className="mb-10 flex flex-col gap-3">
          {c.eyebrow && <span className="font-changa text-sm uppercase tracking-[0.3em] text-white/60">{c.eyebrow}</span>}
          {c.heading && (
            <h2 id={headingId} className="font-changa font-black text-3xl 760:text-4xl text-text-dark leading-tight">
              {c.heading}
            </h2>
          )}
          {c.intro && <p className="font-lato text-white/70 text-base 760:text-lg leading-relaxed max-w-2xl">{c.intro}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 760:grid-cols-2 1200:grid-cols-3 gap-4 760:gap-5">
        {c.cards.map((card) => {
          const color = COLORS[card.color] ?? COLORS.accent
          const href = card.button.href
          const email = href.startsWith('mailto:')
          const lines = card.title.split('\n')
          return (
            <motion.div
              key={card.id}
              initial={{ y: 16 }}
              whileInView={{ y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={enter()}
              className={`group relative bg-surface-dark border ${color.border} transition-all duration-300 hover:-translate-y-1 flex flex-col overflow-hidden`}
            >
              {card.image.src && (
                <div className="relative aspect-3/2 overflow-hidden shrink-0">
                  <Picture
                    // below the page header, so no preload: six preloads held back the header's image
                    sizes="(min-width: 1200px) 33vw, (min-width: 760px) 50vw, 100vw"
                    src={card.image.src}
                    alt={card.image.alt || card.label}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              )}

              <div className="flex-1 px-6 pt-6 pb-4 flex flex-col gap-4">
                {card.label && <span className={`text-[9px] font-mono uppercase tracking-[0.3em] ${color.text}`}>{card.label}</span>}

                <h2 className="font-changa font-black text-2xl 760:text-3xl text-text-dark leading-tight">
                  {lines.map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < lines.length - 1 && <br />}
                    </span>
                  ))}
                </h2>

                <p className="font-lato text-text-dark/90 text-sm leading-relaxed">{card.description}</p>

                {card.prices.length > 0 && (
                  <div className="flex flex-col border-t border-border-dark pt-4 mt-1 gap-0">
                    {card.prices.map((row, i) => (
                      <div key={i} className="flex items-center justify-between gap-4 py-2.5 border-b border-border-dark/40 last:border-0">
                        <div className="flex flex-col">
                          <span className="text-[12px] font-mono text-text-dark">{row.label}</span>
                          {row.note && <span className="text-[9px] font-mono text-muted-dark italic">{row.note}</span>}
                        </div>
                        <span className={`text-base font-changa font-black tabular-nums shrink-0 ${color.text}`}>{row.amount}</span>
                      </div>
                    ))}
                  </div>
                )}

                {card.extras.some((x) => x.trim()) && (
                  <div className="flex flex-col border-t border-border-dark pt-4 mt-1 gap-2">
                    {card.extras
                      .filter((x) => x.trim())
                      .map((item) => (
                        <div key={item} className="flex items-center gap-2">
                          <div className="w-1 h-1 rounded-full bg-muted-dark/40 shrink-0" />
                          <span className="text-[12px] font-mono text-text-dark/90">{item}</span>
                        </div>
                      ))}
                  </div>
                )}

                {card.note && <p className="text-[9px] font-mono text-muted-dark leading-relaxed border-t border-border-dark pt-3 mt-1">{card.note}</p>}
              </div>

              {card.button.label && href && (
                <div className="px-6 pb-6 pt-2 flex flex-col gap-2 mt-auto">
                  <a
                    href={href}
                    {...(isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={`inline-flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-mono uppercase tracking-widest transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black ${color.button}`}
                  >
                    {card.button.label}
                    <ExternalLink className="w-3 h-3 opacity-70" aria-hidden="true" />
                    {isExternal(href) && <span className="sr-only"> (opens in a new tab)</span>}
                  </a>
                  {!email && c.secureNote && <p className="text-[12px] font-mono text-muted-dark uppercase tracking-widest text-center">{c.secureNote}</p>}
                </div>
              )}
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
