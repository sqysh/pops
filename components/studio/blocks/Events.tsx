'use client'

import { EventsBlock } from '@/app/(public)/(home)/_components/EventsBlock'
import type { BlockContent } from '@/lib/studio/define'
import type { events } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof events>

/** Published events from the admin still to come, soonest first, as the home page lists them. Nothing shows while there are none. */
export function Events({ block, live }: BlockProps) {
  const c = block.content as Content
  return (
    <EventsBlock
      events={live?.events ?? []}
      text={{ id: `${block.id}-heading`, eyebrow: c.eyebrow, heading: c.heading, all: c.all.label && c.all.href ? c.all : null }}
    />
  )
}
