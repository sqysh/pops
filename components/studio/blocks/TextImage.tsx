'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Lock, Shield } from 'lucide-react'
import Picture from '@/components/common/Picture'
import { enter } from '@/lib/constants/motion'
import type { BlockContent } from '@/lib/studio/define'
import type { textImage } from '@/lib/studio/blocks'
import { RichText } from '../RichText'
import { isExternal, type BlockProps } from '../types'

type Content = BlockContent<typeof textImage>

const TEXT = 'font-lato text-white/60 text-sm 430:text-base leading-relaxed'
// the first paragraph is set off with the site's red edge, as on the student pages
const FIRST = 'first:border-l-2 first:border-blaze first:pl-5'
// reassurances by the button take a shield, then a lock
const TRUST = [
  { Icon: Shield, color: 'text-green-400' },
  { Icon: Lock, color: 'text-blue-400' }
]

/**
 * A story beside a photo that fills its half, as on the student pages: the
 * photo fades into the page toward the text and carries up to two figures;
 * the text has its label, heading, paragraphs, key facts and a button. On
 * phones the text comes first.
 */
export function TextImage({ block }: BlockProps) {
  const c = block.content as Content
  const right = block.variant.side === 'right'
  const headingId = `${block.id}-heading`
  const badges = c.badges.filter((b) => b.value || b.label)
  const facts = c.facts.filter((f) => f.label || f.value)
  const trust = c.trust.filter((t) => t.trim()).slice(0, TRUST.length)
  const button = c.link.label && c.link.href

  return (
    <div className="relative px-4 990:px-12 xl:px-4">
      <section aria-labelledby={headingId} className="relative z-10 py-20 990:py-32">
        <div className="max-w-[320px] 430:max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 mx-auto">
          <div className="grid grid-cols-1 1200:grid-cols-2 gap-0 items-stretch">
            <motion.div
              initial={{ x: right ? 16 : -16 }}
              animate={{ x: 0 }}
              transition={enter()}
              className={`relative order-2 overflow-hidden min-h-80 430:min-h-96 1200:min-h-0 ${right ? '1200:order-2' : '1200:order-1'}`}
            >
              {c.image.src && <Picture src={c.image.src} alt={c.image.alt} className="absolute inset-0 w-full h-full object-cover" />}
              <div
                className={`absolute inset-0 from-transparent via-transparent to-black hidden 1200:block ${right ? 'bg-linear-to-l' : 'bg-linear-to-r'}`}
                aria-hidden="true"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black via-transparent to-transparent block 1200:hidden" aria-hidden="true" />

              {badges.length > 0 && (
                <div className="absolute bottom-6 left-6 z-10 flex flex-col gap-3">
                  {badges.map((badge) => (
                    <div key={badge.id} className="flex items-center gap-3 bg-black/70 backdrop-blur-sm px-4 py-3 border-l-2 border-blaze">
                      <span className="font-changa text-2xl text-blaze-text leading-none">{badge.value}</span>
                      <span className="font-lato text-white/70 text-sm uppercase tracking-widest">{badge.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ x: right ? -16 : 16 }}
              animate={{ x: 0 }}
              transition={enter(0.05)}
              className={`order-1 bg-black/60 backdrop-blur-sm py-12 990:py-16 flex flex-col justify-center border-t border-white/10 1200:border-t-0 ${
                right ? '1200:order-1 1200:border-r 1200:pr-12' : '1200:order-2 1200:border-l 1200:pl-12'
              }`}
            >
              {c.eyebrow && (
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-6 h-px bg-blaze" aria-hidden="true" />
                  <span className="font-changa text-sm uppercase tracking-[0.25em] text-blaze-text">{c.eyebrow}</span>
                </div>
              )}

              <h2 id={headingId} className="font-changa text-3xl 430:text-4xl 990:text-5xl text-white leading-tight mb-6">
                {c.heading}
              </h2>

              <div className="flex flex-col gap-4 mb-10">
                <RichText doc={c.body} paragraph={`${TEXT} ${FIRST}`} heading="font-changa text-xl text-white" list={`${TEXT} list-disc pl-6 space-y-1 marker:text-blaze`} />
              </div>

              {facts.length > 0 && (
                <ul role="list" className="flex flex-col divide-y divide-white/10 mb-10">
                  {facts.map((fact) => (
                    <li key={fact.id} className="flex items-start gap-3 py-3">
                      <span className="font-changa text-sm uppercase tracking-widest text-blaze-text w-24 shrink-0 pt-0.5">{fact.label}</span>
                      <span className="font-lato text-white/70 text-sm leading-relaxed">{fact.value}</span>
                    </li>
                  ))}
                </ul>
              )}

              {trust.length > 0 && (
                <div className="flex flex-wrap items-center gap-5 mb-10">
                  {trust.map((line, i) => {
                    const { Icon, color } = TRUST[i]
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 shrink-0 ${color}`} aria-hidden="true" />
                        <span className="font-lato text-sm text-white/60 uppercase tracking-wider">{line}</span>
                      </div>
                    )
                  })}
                </div>
              )}

              {button && (
                <a
                  href={c.link.href}
                  {...(isExternal(c.link.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group inline-flex items-center gap-3 bg-blaze hover:bg-blazehover text-white px-8 py-4 font-changa text-sm uppercase tracking-widest transition-colors duration-300 w-full 430:w-fit justify-center 430:justify-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  <span className="whitespace-nowrap">{c.link.label}</span>
                  {isExternal(c.link.href) && <span className="sr-only"> (opens in a new tab)</span>}
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </a>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  )
}
