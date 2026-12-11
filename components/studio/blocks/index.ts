import type { ComponentType } from 'react'
import type { Block } from '@/lib/studio/document'
import { BLOCKS, type ThemeKey } from '@/lib/studio/registry'
import type { BlockProps } from '../types'
import { Contact } from './Contact'
import { EventDetails } from './EventDetails'
import { EventHero } from './EventHero'
import { Funds } from './Funds'
import { PageHeader } from './PageHeader'
import { SmallPrint } from './SmallPrint'
import { TextBlock } from './TextBlock'
import { Tickets } from './Tickets'
import { Tiers } from './Tiers'
import { TwoColumns } from './TwoColumns'

/**
 * How each block type is drawn. Block types without an entry are not drawn yet;
 * a preview says so, and the public page leaves them out.
 */
export const RENDERERS: Partial<Record<string, ComponentType<BlockProps>>> = {
  contact: Contact,
  eventDetails: EventDetails,
  eventHero: EventHero,
  funds: Funds,
  pageHeader: PageHeader,
  richText: TextBlock,
  smallPrint: SmallPrint,
  tickets: Tickets,
  tiers: Tiers,
  twoColumns: TwoColumns
}

/** The artistic touches each renderer draws. The editor offers only these. */
export const EFFECTS: Partial<Record<string, { ambient?: readonly string[]; flourish?: boolean; scrollCue?: boolean }>> = {
  eventHero: { scrollCue: true },
  eventDetails: { ambient: ['bubbles'], flourish: true }
}

/**
 * The page themes each renderer is designed for. Most were built from one page,
 * so they suit that page's theme only; the editor offers a block only on pages
 * of a theme it suits.
 */
export const THEMES_DRAWN: Partial<Record<string, readonly ThemeKey[]>> = {
  contact: ['pops', 'gala'],
  eventDetails: ['gala'],
  eventHero: ['gala'],
  funds: ['pops'],
  pageHeader: ['pops'],
  richText: ['pops', 'gala'],
  smallPrint: ['pops'],
  tickets: ['gala'],
  tiers: ['gala'],
  twoColumns: ['pops']
}

/** Layout options a renderer doesn't draw yet. The editor shows them as not available. */
const NOT_DRAWN: Partial<Record<string, Record<string, readonly string[]>>> = {
  contact: { layout: ['columns'] },
  eventDetails: { layout: ['split'] },
  funds: { layout: ['rows'] },
  pageHeader: { align: ['center'] },
  tickets: { layout: ['list'] }
}

/** Layout options drawn in one theme only: Contact's bar is the regular pages' style, its strip the gala one. */
const THEME_ONLY: Partial<Record<string, Record<string, Partial<Record<string, ThemeKey>>>>> = {
  contact: { layout: { bar: 'pops', strip: 'gala' } }
}

export const canDraw = (type: string, theme: ThemeKey) => !!RENDERERS[type] && !!THEMES_DRAWN[type]?.includes(theme)

/** Whether a layout option looks right on a page of this theme. */
export function optionDrawn(type: string, theme: ThemeKey, group: string, value: string) {
  if (NOT_DRAWN[type]?.[group]?.includes(value)) return false
  const only = THEME_ONLY[type]?.[group]?.[value]
  return !only || only === theme
}

/** The block with every layout choice moved to one that looks right in this theme (for new blocks). */
export function fitToTheme(block: Block, theme: ThemeKey): Block {
  const variant = { ...block.variant }
  for (const g of BLOCKS[block.type]?.variants ?? []) {
    if (!optionDrawn(block.type, theme, g.key, variant[g.key]))
      variant[g.key] = g.options.find(([v]) => optionDrawn(block.type, theme, g.key, v))?.[0] ?? variant[g.key]
  }
  return { ...block, variant }
}
