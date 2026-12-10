import { z } from 'zod'
import { imageSchema } from './fields.ts'

/*
 * Artistic touches: optional decorations a client switches on per block. They
 * are drawn in the page color by the renderer; here is only what is stored.
 * One moving background per block at most.
 */

export const AMBIENTS = [
  ['bubbles', 'Bubbles'],
  ['notes', 'Notes'],
  ['sparkles', 'Sparkles'],
  ['particles', 'Particles']
] as const

export const ORNAMENTS = [
  ['diamond', 'Diamond'],
  ['star', 'Star'],
  ['sparkle', 'Sparkle'],
  ['note', 'Note'],
  ['dots', 'Dots'],
  ['bubbles', 'Bubbles'],
  ['wave', 'Wave'],
  ['swash', 'Swash'],
  ['double', 'Double rule']
] as const

export const FLOURISH_PLACES = [
  ['top', 'Top'],
  ['bottom', 'Bottom'],
  ['both', 'Both']
] as const

const values = <T extends readonly (readonly [string, string])[]>(pairs: T) => pairs.map(([v]) => v) as unknown as [T[number][0], ...T[number][0][]]

/** Block types that open a page; only they get the scroll cue, and they skip flourishes and backdrops. */
export const HERO_TYPES = ['hero', 'eventHero', 'pageHeader'] as const

export const decorSchema = z.object({
  ambient: z.enum(values(AMBIENTS)).nullable().default(null),
  glow: z.boolean().default(false),
  corners: z.boolean().default(false),
  flourish: z
    .object({ kind: z.enum(values(ORNAMENTS)).default('diamond'), place: z.enum(values(FLOURISH_PLACES)).default('top') })
    .nullable()
    .default(null),
  scrollCue: z.object({ label: z.string().trim().max(24).default('') }).nullable().default(null),
  backdrop: imageSchema.nullable().default(null)
})

export type Decor = z.infer<typeof decorSchema>
export type Ornament = (typeof ORNAMENTS)[number][0]
