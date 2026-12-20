import * as blocks from './blocks/index.ts'
import type { BlockDef } from './define.ts'

export const BLOCKS: Record<string, BlockDef> = Object.fromEntries(Object.values(blocks).map((def) => [def.type, def as BlockDef]))
export type BlockType = keyof typeof blocks

/** How the add-block menu is organized. Every block type appears exactly once. */
export const BLOCK_GROUPS = [
  { name: 'Page basics', types: ['pageHeader', 'hero', 'richText', 'twoColumns', 'textImage', 'story', 'features', 'document', 'smallPrint'] },
  { name: 'Concerts and events', types: ['concerts', 'packages', 'venues', 'eventHero', 'eventDetails', 'schedule', 'tickets'] },
  { name: 'Fundraising', types: ['funds', 'tiers', 'rates', 'stats'] },
  { name: 'Photos and video', types: ['video', 'photoGrid'] },
  { name: 'People and information', types: ['people', 'testimonials', 'quote', 'faq', 'contact', 'form'] },
  { name: 'News and promotion', types: ['news', 'events', 'cta', 'logos'] },
  { name: 'Decoration', types: ['divider'] }
] as const

/**
 * Site themes. A theme is a set of design tokens applied by the renderer; the
 * document only names one. `background` is what the page color is checked against.
 */
export const THEMES = {
  pops: { name: 'The Pops', background: '#000000' }, // background matches --color-bg-dark in globals.css
  gala: { name: 'Gala', background: '#040608' }
} as const
export type ThemeKey = keyof typeof THEMES
