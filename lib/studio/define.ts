import type { ContentOf, FieldSpec, NoteField, Variant } from './fields.ts'

/** A set of layout choices, the only kind of choice a client gets about how a block looks. */
export interface VariantGroup {
  key: string
  label: string
  options: readonly (readonly [string, string])[]
  /** How the editor previews each option: a layout sketch (default), an ornament, or the content source. */
  show?: 'sketch' | 'ornament' | 'source'
}

export interface BlockDef<Fs extends readonly FieldSpec[] = readonly FieldSpec[]> {
  type: string
  name: string
  blurb: string
  variants: readonly VariantGroup[]
  fields: Fs
  /** The admin table the block reads (always, or when its source is set to it). Shown read-only in the editor. */
  live?: string
  /** Content a new block starts with, to edit rather than type from nothing (its lists' items get their ids then). */
  starter?: Record<string, unknown>
  /** A word on the block's tile in the library, like New, so a fresh block gets noticed. */
  badge?: string
}

export const defineBlock = <const Fs extends readonly FieldSpec[]>(def: BlockDef<Fs>) => def

export type BlockContent<D> = D extends BlockDef<infer Fs> ? ContentOf<Fs> : never

/** "Typed here" or "From <admin table>", for blocks whose list can come from either. */
export const sourceGroup = (from: string): VariantGroup => ({
  key: 'source',
  label: 'Where the content comes from',
  show: 'source',
  options: [
    ['typed', 'Typed here'],
    ['live', from]
  ]
})
export const isLive = (v: Variant) => v.source === 'live'
export const isTyped = (v: Variant) => v.source !== 'live'

export const liveNote = (where: string, when?: (v: Variant) => boolean): NoteField => ({
  key: 'liveNote',
  kind: 'note',
  label: '',
  text: `This list comes from ${where} in admin. Add, edit or reorder there and it updates here on its own.`,
  when
})
