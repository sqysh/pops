'use client'

import { motion } from 'framer-motion'
import Picture from '@/components/common/Picture'
import { REVEAL_VIEWPORT, enter } from '@/lib/constants/motion'
import type { BlockContent } from '@/lib/studio/define'
import type { story } from '@/lib/studio/blocks'
import { Backdrop } from '../decor/Backdrop'
import { RichText } from '../RichText'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof story>

const TEXT = 'font-lato text-white text-sm 430:text-base leading-relaxed'
// the story's first paragraph is set off with the site's red edge, as on About and Robyn Bell
const FIRST = 'first:border-l-2 first:border-blaze first:pl-5'
const LIST = `${TEXT} list-disc pl-6 space-y-1 marker:text-blaze`
const SUBHEADING = 'font-changa text-xl text-white leading-tight'

function Eyebrow({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="w-6 h-px bg-blaze" aria-hidden="true" />
      <span className="font-changa text-sm uppercase tracking-[0.25em] text-blaze-text">{text}</span>
    </div>
  )
}

/**
 * A longer story beside a sidebar with a short note, a portrait and
 * highlights. On phones the story comes first, wherever the sidebar sits on
 * wide screens. It has the two looks of the pages it was built from: with a
 * wide photo above the story (Robyn Bell), the two panels sit apart on the
 * page and the text a little tighter; without one (About), they share
 * hairlines and the sidebar runs the story's full height.
 */
export function Story({ block }: BlockProps) {
  const c = block.content as Content
  const left = block.variant.sidebar === 'left'
  const headingId = `${block.id}-heading`
  const facts = c.facts.filter((f) => f.trim())
  const sideList = c.sideList.filter((f) => f.trim())
  const sideNote = c.sideEyebrow || c.sideHeading || c.sideText
  const sidebar = sideNote || c.sidePhoto.src || sideList.length > 0
  const photo = !!c.image.src

  return (
    <section aria-labelledby={c.heading ? headingId : undefined} className="relative min-h-dvh px-4 990:px-12 xl:px-4 py-20 990:py-32">
      <Backdrop image={block.decor.backdrop} opacity="opacity-5" />
      <div className={`relative z-10 max-w-[320px] 430:max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 mx-auto grid grid-cols-1 1200:grid-cols-12 gap-px ${photo ? 'items-start' : 'bg-white/10'}`}>
        <motion.div
          initial={{ x: 20 }}
          whileInView={{ x: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter(0.05)}
          className={`bg-black ${sidebar ? '1200:col-span-8' : '1200:col-span-12'} ${left ? '1200:order-2' : ''}`}
        >
          {photo && (
            <div className="relative overflow-hidden">
              <Picture src={c.image.src} alt={c.image.alt} className="w-full h-auto aspect-video object-cover" priority />
              <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" aria-hidden="true" />
            </div>
          )}

          <div className={photo ? 'px-6 430:px-10 py-10 flex flex-col gap-8' : 'p-7 430:p-10 990:p-14'}>
            {(c.eyebrow || c.heading) && (
              <div>
                {c.eyebrow && <Eyebrow text={c.eyebrow} className={c.heading ? 'mb-5' : 'mb-6'} />}
                {c.heading && (
                  <>
                    <h2 id={headingId} className="font-changa text-2xl 430:text-3xl text-white mb-6 leading-tight">
                      {c.heading}
                    </h2>
                    <div className="w-8 h-px bg-blaze mb-8" aria-hidden="true" />
                  </>
                )}
              </div>
            )}

            <div className={`flex flex-col ${photo ? 'gap-5' : 'gap-6'}`}>
              <RichText doc={c.body} paragraph={`${TEXT} ${FIRST} ${photo ? '' : 'first:text-white/80'}`} heading={SUBHEADING} list={LIST} />
            </div>

            {(c.factsLabel || facts.length > 0) && (
              <div className={`flex flex-col gap-3 border-t border-white/10 pt-8 ${photo ? '' : 'mt-8'}`}>
                {c.factsLabel && <Eyebrow text={c.factsLabel} className="mb-2" />}
                {facts.map((fact, i) => (
                  <p key={i} className="font-changa text-sm tracking-wider text-sunburst uppercase leading-relaxed">
                    {fact}
                  </p>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {sidebar && (
          <section aria-label={c.sideHeading || c.sideEyebrow || undefined} className={`bg-black 1200:col-span-4 ${left ? '1200:order-1' : ''}`}>
            <div className={`flex flex-col 990:sticky 990:top-24 ${photo ? 'px-6 430:px-8 py-8 gap-6' : 'p-7 430:p-10 gap-8'}`}>
              {sideNote && (
                <div>
                  {c.sideEyebrow && <Eyebrow text={c.sideEyebrow} className={photo ? 'mb-5' : 'mb-4'} />}
                  {c.sideHeading && (
                    <>
                      {/* a step below the story's own heading, or the page's main one when the story has none */}
                      <h2 className={`font-changa text-white leading-tight mb-4 ${c.heading ? 'text-xl 430:text-2xl' : 'text-2xl 430:text-3xl'}`}>{c.sideHeading}</h2>
                      <div className={`w-8 h-px bg-blaze ${photo ? 'mb-5' : 'mb-6'}`} aria-hidden="true" />
                    </>
                  )}
                  {c.sideText && <p className={`${TEXT} border-l-2 border-blaze pl-5`}>{c.sideText}</p>}
                </div>
              )}

              {c.sidePhoto.src && (
                <div className="border border-white/10">
                  <Picture src={c.sidePhoto.src} alt={c.sidePhoto.alt} className="w-full h-auto object-cover" />
                  <div className="h-0.5 bg-blaze" aria-hidden="true" />
                </div>
              )}

              {sideList.length > 0 && (
                <ul role="list" className="flex flex-col divide-y divide-white/10">
                  {sideList.map((line, i) => (
                    <li key={i} className="py-3 font-changa text-sm font-medium tracking-widest text-sunburst uppercase">
                      {line}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </div>
    </section>
  )
}
