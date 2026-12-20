'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Download, ExternalLink } from 'lucide-react'
import { SectionLabel } from '@/app/(public)/_components/SectionLabel'
import { REVEAL_VIEWPORT, enter, stagger } from '@/lib/constants/motion'
import type { BlockContent } from '@/lib/studio/define'
import type { stats } from '@/lib/studio/blocks'
import { ICON } from '../icons'
import { isExternal, type BlockProps } from '../types'
import { Panel } from './panel'

type Content = BlockContent<typeof stats>

/**
 * Numbers in a panel: as cards with an icon (the sponsorship page), or as a
 * list of label and number (the advertising page's narrow column), with an
 * optional box under them, like the program book download.
 */
export function Stats({ block }: BlockProps) {
  const c = block.content as Content
  const items = c.items.filter((item) => item.value || item.label)
  const labelId = `${block.id}-heading`

  if (block.variant.style !== 'list')
    return (
      <Panel label={c.heading} labelId={labelId} className="h-full">
        <ul role="list" className="grid grid-cols-2 760:grid-cols-3 gap-px bg-white/10">
          {items.map((item, i) => {
            const Icon = ICON[item.icon]
            return (
              <motion.li
                key={item.id}
                initial={{ y: 12 }}
                whileInView={{ y: 0 }}
                transition={enter(stagger(i))}
                viewport={REVEAL_VIEWPORT}
                className="bg-black p-5 430:p-6 flex flex-col gap-2"
              >
                {Icon && <Icon className="w-4 h-4 text-blaze-text" aria-hidden="true" />}
                <p className="font-changa text-2xl 430:text-3xl text-white">{item.value}</p>
                <p className="font-lato text-sm text-white/70 leading-relaxed">{item.label}</p>
                {item.note && <p className="font-lato text-sm text-white/50 leading-relaxed">{item.note}</p>}
              </motion.li>
            )
          })}
        </ul>
      </Panel>
    )

  const box = c.boxHeading || c.boxText || (c.boxLink.label && c.boxLink.href)
  return (
    <div className="h-full bg-black flex flex-col gap-px">
      <Panel label={c.heading} labelId={labelId} labelGap="mb-6" padding="p-5 990:p-8">
        <dl className="flex flex-col divide-y divide-white/10">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <dt className="font-lato text-white/70 text-sm">{item.label}</dt>
              <dd className="font-changa text-blaze-text text-lg shrink-0">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      {box && (
        <div className="bg-black p-5 990:p-8">
          {c.boxHeading && <SectionLabel className="mb-4">{c.boxHeading}</SectionLabel>}
          {c.boxText && <p className="font-lato text-white/80 text-sm leading-relaxed mb-4">{c.boxText}</p>}
          {c.boxLink.label && c.boxLink.href && <BoxButton label={c.boxLink.label} href={c.boxLink.href} />}
        </div>
      )}
    </div>
  )
}

/** A PDF downloads, another site opens in a new tab, and a page on this site opens in place. */
function BoxButton({ label, href }: { label: string; href: string }) {
  const pdf = /\.pdf$/i.test(href.split(/[?#]/)[0])
  const external = !pdf && isExternal(href)
  const Icon = pdf ? Download : external ? ExternalLink : ArrowRight
  return (
    <a
      href={href}
      {...(pdf ? { download: '' } : external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="inline-flex items-center gap-2 px-4 py-2.5 border border-blaze/30 hover:border-blaze text-blaze-text hover:bg-blaze/10 font-changa text-sm uppercase tracking-[0.2em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
    >
      {pdf && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
      {label}
      {!pdf && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}
