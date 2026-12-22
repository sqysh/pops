'use client'

import { Check } from 'lucide-react'
import { EVENT_COLORS, eventPalette } from '@/lib/studio/accent'
import { Hint, Label } from '../fields/ui'

const swatch = (main: string, light: string) => ({ background: `linear-gradient(135deg, ${main}, ${light} 50%, ${main})` })

/**
 * An event page's color: one of the presets, or the client's own. Gold is
 * stored as no color at all, so pages made before there was a choice stay gold.
 */
export function EventColor({ accent, onChange }: { accent: string | null; onChange: (accent: string | null) => void }) {
  const palette = eventPalette(accent)
  const preset = accent === null ? EVENT_COLORS[0] : EVENT_COLORS.find((c) => c.main === accent.toLowerCase())

  return (
    <div className="grid grid-cols-1 content-start gap-5 p-4">
      <Hint>Headings, buttons, borders and moving backgrounds on this page all take this color. Bubbles Bash is Gold.</Hint>

      <div role="radiogroup" aria-label="Event color" className="grid grid-cols-4 gap-x-2 gap-y-3">
        {EVENT_COLORS.map((c, i) => {
          const chosen = preset?.key === c.key
          return (
            <button
              key={c.key}
              type="button"
              role="radio"
              aria-checked={chosen}
              onClick={() => onChange(i === 0 ? null : c.main)}
              className="group flex flex-col items-center gap-1.5 rounded p-1 text-xs text-neutral-700 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <span
                className={`grid h-10 w-10 place-items-center rounded-full bg-neutral-900 ring-offset-2 ${chosen ? 'ring-2 ring-sky-500' : 'ring-1 ring-neutral-300'}`}
              >
                <span className="grid h-8 w-8 place-items-center rounded-full" style={swatch(c.main, c.light)}>
                  {chosen && <Check className="h-4 w-4 text-neutral-900" aria-hidden="true" />}
                </span>
              </span>
              {c.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-1.5 border-t border-neutral-200 pt-4">
        <Label htmlFor="studio-event-color">Your own color</Label>
        <div className="flex items-center gap-3">
          <input
            id="studio-event-color"
            type="color"
            value={accent ?? EVENT_COLORS[0].main}
            onChange={(e) => onChange(e.target.value)}
            className="h-10 w-14 cursor-pointer rounded border border-neutral-300 bg-white p-1"
          />
          <span className="font-mono text-xs uppercase text-neutral-600">{preset ? 'Using a preset' : accent}</span>
        </div>
        <Hint>For a sponsor’s or a theme’s color. Pick one from the box, or type its code there.</Hint>
        {palette.adjusted && (
          <p className="flex items-center gap-2 text-xs text-neutral-700">
            <span className="h-4 w-4 shrink-0 rounded-full border border-neutral-300" style={swatch(palette.main, palette.light)} aria-hidden="true" />
            Lightened to {palette.main.toUpperCase()} so text and buttons stay readable on the dark page.
          </p>
        )}
      </div>
    </div>
  )
}
