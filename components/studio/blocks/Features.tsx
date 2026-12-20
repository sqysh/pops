'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter, stagger } from '@/lib/constants/motion'
import type { BlockContent } from '@/lib/studio/define'
import type { features } from '@/lib/studio/blocks'
import { ICON } from '../icons'
import type { BlockProps } from '../types'
import { Panel } from './panel'

type Content = BlockContent<typeof features>

const COLUMNS = { one: '', two: '760:grid-cols-2', three: '760:grid-cols-2 990:grid-cols-3' } as const

/**
 * Reasons or benefits in a panel: as cards with an icon box (the sponsorship
 * page) or as a simple list between hairlines (the advertising page). A note
 * can follow in a panel of its own, set off with the red edge.
 */
export function Features({ block }: BlockProps) {
  const c = block.content as Content
  const simple = block.variant.layout === 'simple'
  const columns = COLUMNS[block.variant.columns as keyof typeof COLUMNS] ?? COLUMNS.two
  const items = c.items.filter((item) => item.title || item.text)

  return (
    <div className="h-full flex flex-col bg-black">
      <Panel label={c.heading} labelId={`${block.id}-heading`} labelGap={simple ? 'mb-6' : undefined} className="grow">
        {c.intro && <p className="font-lato text-white/80 text-sm leading-relaxed mb-6">{c.intro}</p>}
        {simple ? (
          <ul role="list" className={`grid grid-cols-1 ${columns} gap-x-10`}>
            {items.map((item) => (
              <li key={item.id} className="py-4 first:pt-0 last:pb-0 border-b border-white/10 last:border-0">
                <h3 className="font-changa text-white text-base mb-1">{item.title}</h3>
                <p className="font-lato text-white/80 text-sm leading-relaxed">{item.text}</p>
              </li>
            ))}
          </ul>
        ) : (
          <ul role="list" className={`grid grid-cols-1 ${columns} gap-px bg-white/10`}>
            {items.map((item, i) => {
              const Icon = ICON[item.icon]
              return (
                <motion.li
                  key={item.id}
                  initial={{ y: 12 }}
                  whileInView={{ y: 0 }}
                  transition={enter(stagger(i))}
                  viewport={REVEAL_VIEWPORT}
                  className="bg-black p-5 430:p-6 flex items-start gap-4"
                >
                  {Icon && (
                    <div className="w-8 h-8 border border-blaze/30 bg-blaze/5 flex items-center justify-center shrink-0" aria-hidden="true">
                      <Icon className="w-4 h-4 text-blaze-text" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-changa text-white text-base mb-1">{item.title}</h3>
                    <p className="font-lato text-sm text-white/80 leading-relaxed">{item.text}</p>
                  </div>
                </motion.li>
              )
            })}
          </ul>
        )}
      </Panel>

      {c.note && (
        <div className="bg-black p-5 990:p-10">
          <p className="font-lato text-white/80 text-sm leading-relaxed border-l-2 border-blaze pl-5">{c.note}</p>
        </div>
      )}
    </div>
  )
}
