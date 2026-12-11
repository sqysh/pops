/* What every part of the concerts board shares: its grid, status words and colours, dates in Florida time. */

/**
 * Spreadsheet density, web app surface: 32px rows and tight vertical padding,
 * but horizontal rules only, no cell borders, and no grey chrome.
 */
export const ROW = 'grid grid-cols-[minmax(0,180px)_88px_minmax(0,1fr)_128px_minmax(0,200px)_40px] items-center gap-4 px-4'
export const CELL_PAD = 'py-1.5 min-h-8'

export const STATUS_LABEL: Record<string, string> = {
  ON_SALE: 'On sale',
  PRESALE: 'Presale',
  NOT_ON_SALE: 'Not on sale',
  SOLD_OUT: 'Sold out',
  CANCELED: 'Canceled'
}

/** A dot carries the state; the text stays near-black unless something is off. */
export const STATUS_DOT: Record<string, string> = {
  ON_SALE: 'bg-emerald-500',
  PRESALE: 'bg-amber-500',
  NOT_ON_SALE: 'bg-neutral-300',
  SOLD_OUT: 'bg-amber-500',
  CANCELED: 'bg-red-500'
}

export const TIMEZONE = 'America/New_York'

export const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: TIMEZONE
  })

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TIMEZONE })

export const Dot = ({ className }: { className: string }) => (
  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${className}`} aria-hidden="true" />
)
