'use client'

import { EFFECTS } from '@/components/studio/blocks'
import { AMBIENTS, FLOURISH_PLACES, ORNAMENTS, type Decor } from '@/lib/studio/decor'
import type { Block } from '@/lib/studio/document'
import type { ChangeBlock } from './BlockSettings'
import { ImageEditor } from '../fields/media'
import { Hint, INPUT, Label } from '../fields/ui'

function Switch({
  id,
  checked,
  onChange,
  label
}: {
  id: string
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 text-sm text-neutral-800">
      {label}
      <span className="relative inline-flex">
        <input
          id={id}
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="h-5 w-9 rounded-full bg-neutral-300 transition-colors peer-checked:bg-sky-500 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-500 peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  )
}

const BACKDROP = { key: 'backdrop', kind: 'image', label: 'Faint photo behind the block', optional: true } as const

/** Optional artistic touches, only those the block's renderer draws. */
export function EffectsTab({ block, onChange }: { block: Block; onChange: ChangeBlock }) {
  const offered = EFFECTS[block.type]
  const decor = block.decor
  const set = (patch: Partial<Decor>) => onChange((b) => ({ ...b, decor: { ...b.decor, ...patch } }), `${block.id}:decor`)

  if (!offered) return <Hint>This block has no artistic touches yet.</Hint>

  return (
    <>
      <Hint>Optional touches, drawn in the page’s colors. Turn any of them off again at any time.</Hint>

      {offered.ambient && (
        <div className="grid grid-cols-1 gap-1.5">
          <Label htmlFor={`studio-${block.id}-ambient`}>Moving background</Label>
          <select
            id={`studio-${block.id}-ambient`}
            className={INPUT}
            value={decor.ambient ?? ''}
            onChange={(e) => set({ ambient: (e.target.value || null) as Decor['ambient'] })}
          >
            <option value="">None</option>
            {AMBIENTS.filter(([v]) => offered.ambient!.includes(v)).map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
          <Hint>Pauses for visitors who turn motion off.</Hint>
        </div>
      )}

      {offered.flourish && (
        <div className="grid grid-cols-1 gap-2">
          <Switch
            id={`studio-${block.id}-flourish`}
            label="Ornament"
            checked={!!decor.flourish}
            onChange={(on) => set({ flourish: on ? { kind: 'diamond', place: 'top' } : null })}
          />
          {decor.flourish && (
            <div className="grid grid-cols-2 gap-2">
              <div className="grid grid-cols-1 gap-1">
                <label htmlFor={`studio-${block.id}-flourish-kind`} className="text-xs text-neutral-600">
                  Shape
                </label>
                <select
                  id={`studio-${block.id}-flourish-kind`}
                  className={INPUT}
                  value={decor.flourish.kind}
                  onChange={(e) =>
                    set({ flourish: { ...decor.flourish!, kind: e.target.value as NonNullable<Decor['flourish']>['kind'] } })
                  }
                >
                  {ORNAMENTS.map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 gap-1">
                <label htmlFor={`studio-${block.id}-flourish-place`} className="text-xs text-neutral-600">
                  Where
                </label>
                <select
                  id={`studio-${block.id}-flourish-place`}
                  className={INPUT}
                  value={decor.flourish.place}
                  onChange={(e) =>
                    set({ flourish: { ...decor.flourish!, place: e.target.value as NonNullable<Decor['flourish']>['place'] } })
                  }
                >
                  {FLOURISH_PLACES.map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      {offered.backdrop && (
        <div className="grid grid-cols-1 gap-1.5">
          <ImageEditor
            id={`studio-${block.id}-backdrop`}
            decorative
            spec={BACKDROP}
            value={decor.backdrop ?? { src: '', alt: '' }}
            onChange={(v) => set({ backdrop: v.src ? v : null })}
          />
          <Hint>Faded far into the background and still while the page scrolls.</Hint>
        </div>
      )}

      {offered.scrollCue && (
        <div className="grid grid-cols-1 gap-2">
          <Switch
            id={`studio-${block.id}-cue`}
            label="Scroll-down cue"
            checked={!!decor.scrollCue}
            onChange={(on) => set({ scrollCue: on ? { label: 'Scroll down' } : null })}
          />
          {decor.scrollCue && (
            <div className="grid grid-cols-1 gap-1">
              <label htmlFor={`studio-${block.id}-cue-label`} className="text-xs text-neutral-600">
                Its words
              </label>
              <input
                id={`studio-${block.id}-cue-label`}
                className={INPUT}
                maxLength={24}
                value={decor.scrollCue.label}
                onChange={(e) => set({ scrollCue: { label: e.target.value } })}
              />
            </div>
          )}
        </div>
      )}
    </>
  )
}
