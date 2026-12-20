'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter, stagger } from '@/lib/constants/motion'
import type { BlockContent } from '@/lib/studio/define'
import type { tiers } from '@/lib/studio/blocks'
import { RichText } from '../RichText'
import type { BlockProps } from '../types'
import { Panel } from './panel'

type Content = BlockContent<typeof tiers>

/** A level's benefit lines in groups: a line ending with a colon heads the lines after it ("Print:"). */
function benefitGroups(lines: string[]) {
  const groups: { heading: string; items: string[] }[] = []
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    if (line.endsWith(':')) groups.push({ heading: line.slice(0, -1), items: [] })
    else if (groups.length) groups.at(-1)!.items.push(line)
    else groups.push({ heading: '', items: [line] })
  }
  return groups.filter((g) => g.items.length)
}

/** Sponsorship levels as cards in a panel, as on the sponsorship page: name and price, then what each level includes. */
export function TierCards({ block }: BlockProps) {
  const c = block.content as Content

  return (
    <Panel label={c.heading} labelId={`${block.id}-heading`} className="h-full">
      {c.intro.length > 0 && (
        <div className="flex flex-col gap-4 mb-8">
          <RichText doc={c.intro} paragraph="font-lato text-white/80 text-sm leading-relaxed" />
        </div>
      )}
      <ul role="list" className="grid grid-cols-1 760:grid-cols-2 990:grid-cols-3 gap-px bg-white/10">
        {c.levels.map((level, i) => (
          <motion.li
            key={level.id}
            initial={{ y: 12 }}
            whileInView={{ y: 0 }}
            transition={enter(stagger(i))}
            viewport={REVEAL_VIEWPORT}
            className="bg-black flex flex-col"
          >
            <div className="border-b border-white/10 p-5 430:p-6">
              {level.label && (
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-px bg-blaze shrink-0" aria-hidden="true" />
                  <p className="font-mono text-sm uppercase tracking-[0.2em] text-blaze-text">{level.label}</p>
                </div>
              )}
              <h3 className="font-changa text-xl text-white mb-1">{level.name}</h3>
              <p className="font-changa text-2xl text-blaze-text">{level.price}</p>
              {level.description && <p className="font-lato text-sm text-white/70 leading-relaxed mt-3">{level.description}</p>}
            </div>

            <div className="p-5 430:p-6 flex flex-col gap-5 grow">
              {benefitGroups(level.benefits).map((group, g) => (
                <div key={g}>
                  {group.heading && <p className="font-mono text-sm uppercase tracking-[0.2em] text-white/60 mb-2">{group.heading}</p>}
                  <ul role="list" className="flex flex-col gap-1.5">
                    {group.items.map((item, k) => (
                      <li key={k} className="flex items-start gap-2">
                        <span className="w-1 h-1 rounded-full bg-blaze shrink-0 mt-1.5" aria-hidden="true" />
                        <span className="font-lato text-sm text-white/80 leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.li>
        ))}
      </ul>
    </Panel>
  )
}
