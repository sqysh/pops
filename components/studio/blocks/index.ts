import type { ComponentType } from 'react'
import type { Block } from '@/lib/studio/document'
import { AMBIENTS } from '@/lib/studio/decor'
import { BLOCKS, type ThemeKey } from '@/lib/studio/registry'
import type { BlockProps } from '../types'
import { Contact } from './Contact'
import { Cta } from './Cta'
import { DocumentBlock } from './Document'
import { EventDetails } from './EventDetails'
import { EventHero } from './EventHero'
import { Features } from './Features'
import { Concerts } from './Concerts'
import { Form } from './Form'
import { Funds } from './Funds'
import { Giving } from './Giving'
import { Hero } from './Hero'
import { Logos } from './Logos'
import { News } from './News'
import { Packages } from './Packages'
import { PageHeader } from './PageHeader'
import { People } from './People'
import { PhotoGrid } from './PhotoGrid'
import { Rates } from './Rates'
import { SmallPrint } from './SmallPrint'
import { Stats } from './Stats'
import { Story } from './Story'
import { TextBlock } from './TextBlock'
import { Testimonials } from './Testimonials'
import { TextImage } from './TextImage'
import { Tickets } from './Tickets'
import { Tiers } from './Tiers'
import { Venues } from './Venues'
import { Video } from './Video'
import { TwoColumns } from './TwoColumns'

/**
 * How each block type is drawn. Block types without an entry are not drawn yet;
 * a preview says so, and the public page leaves them out.
 */
export const RENDERERS: Partial<Record<string, ComponentType<BlockProps>>> = {
  contact: Contact,
  cta: Cta,
  document: DocumentBlock,
  eventDetails: EventDetails,
  eventHero: EventHero,
  features: Features,
  concerts: Concerts,
  form: Form,
  funds: Funds,
  giving: Giving,
  hero: Hero,
  logos: Logos,
  news: News,
  packages: Packages,
  pageHeader: PageHeader,
  people: People,
  photoGrid: PhotoGrid,
  rates: Rates,
  richText: TextBlock,
  smallPrint: SmallPrint,
  stats: Stats,
  testimonials: Testimonials,
  story: Story,
  textImage: TextImage,
  tickets: Tickets,
  tiers: Tiers,
  twoColumns: TwoColumns,
  venues: Venues,
  video: Video
}

const ALL_AMBIENTS = AMBIENTS.map(([v]) => v)

/** The artistic touches each renderer draws. The editor offers only these. */
export const EFFECTS: Partial<
  Record<string, { ambient?: readonly string[]; flourish?: boolean; scrollCue?: boolean; backdrop?: boolean }>
> = {
  document: { backdrop: true },
  eventHero: { scrollCue: true, ambient: ALL_AMBIENTS },
  eventDetails: { ambient: ALL_AMBIENTS, flourish: true },
  story: { backdrop: true },
  tickets: { ambient: ALL_AMBIENTS }
}

/**
 * The page themes each renderer is designed for. Most were built from one page,
 * so they suit that page's theme only; the editor offers a block only on pages
 * of a theme it suits.
 */
export const THEMES_DRAWN: Partial<Record<string, readonly ThemeKey[]>> = {
  concerts: ['pops'],
  contact: ['pops', 'gala'],
  cta: ['pops'],
  form: ['pops'],
  hero: ['pops'],
  logos: ['pops'],
  document: ['pops'],
  eventDetails: ['gala'],
  eventHero: ['gala'],
  features: ['pops'],
  funds: ['pops'],
  giving: ['pops'],
  news: ['pops'],
  packages: ['pops'],
  pageHeader: ['pops'],
  people: ['pops'],
  photoGrid: ['pops'],
  rates: ['pops'],
  richText: ['pops', 'gala'],
  smallPrint: ['pops'],
  stats: ['pops'],
  testimonials: ['pops'],
  story: ['pops'],
  textImage: ['pops'],
  tickets: ['gala'],
  tiers: ['gala', 'pops'],
  twoColumns: ['pops'],
  venues: ['pops'],
  video: ['pops']
}

/** Layout options a renderer doesn't draw yet. The editor shows them as not available. */
const NOT_DRAWN: Partial<Record<string, Record<string, readonly string[]>>> = {
  hero: { layout: ['bleed', 'split', 'type'] },
  logos: { layout: ['strip', 'grid'] },
  eventDetails: { layout: ['split'] },
  funds: { layout: ['rows'] },
  // drawn as the news, media, team and home pages are
  packages: { layout: ['rows'] },
  pageHeader: { align: ['center'] },
  people: { layout: ['list'], source: ['typed'] },
  photoGrid: { layout: ['mosaic', 'three', 'two'] },
  stats: { style: ['row', 'photo'] },
  textImage: { frame: ['framed'] },
  testimonials: { layout: ['wall'] },
  tickets: { layout: ['list'] },
  venues: { layout: ['rows'] },
  video: { layout: ['single', 'grid'] }
}

/** Layout options drawn in one theme only: Contact's bar and person card are the regular pages' style, its strip the gala one. */
const THEME_ONLY: Partial<Record<string, Record<string, Partial<Record<string, ThemeKey>>>>> = {
  contact: { layout: { bar: 'pops', strip: 'gala', columns: 'pops', line: 'pops', cards: 'pops' } },
  cta: { style: { box: 'pops', band: 'pops', photo: 'pops' } },
  tiers: { style: { detailed: 'gala', compact: 'gala', cards: 'pops' } }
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
