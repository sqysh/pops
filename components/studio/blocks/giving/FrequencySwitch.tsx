import { CADENCE, type Frequency } from '@/lib/giving/cadence'

/** Monthly, Quarterly or Yearly: the switch that reprices every rank. */
export function FrequencySwitch({ value, onChange }: { value: Frequency; onChange: (f: Frequency) => void }) {
  return (
    <div role="radiogroup" aria-label="How often" className="inline-flex gap-1 rounded-full border border-white/15 bg-white/5 p-1">
      {(Object.keys(CADENCE) as Frequency[]).map((f) => (
        <button
          key={f}
          type="button"
          role="radio"
          aria-checked={value === f}
          onClick={() => onChange(f)}
          className={`h-11 rounded-full px-6 font-lato text-base font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze ${
            value === f ? 'bg-blaze text-white' : 'text-white/70 hover:text-white'
          }`}
        >
          {CADENCE[f].label}
        </button>
      ))}
    </div>
  )
}
