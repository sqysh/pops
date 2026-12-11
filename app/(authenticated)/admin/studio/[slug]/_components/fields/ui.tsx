import type { ReactNode } from 'react'

/* Styles and small pieces shared by the Studio editor's panel. */

export const INPUT =
  'w-full min-w-0 max-w-full h-9 px-2.5 border border-neutral-300 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500'
/** A fixed-width box beside a full-width one (a price's amount); swaps the width rather than adding a second one. */
export const AMOUNT = `${INPUT.replace('w-full ', '')} w-24 shrink-0`
export const TEXTAREA = INPUT.replace('h-9', 'min-h-20 py-2 leading-snug')
export const SMALL_BUTTON =
  'inline-flex items-center gap-1.5 h-8 px-3 border border-neutral-300 bg-white text-xs font-medium text-neutral-800 hover:bg-neutral-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500'
export const ICON_BUTTON =
  'grid h-7 w-7 place-items-center text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500'

/** The datalist of the site's pages, so link fields suggest them. Rendered once by the editor. */
export const SITE_PAGES_LIST = 'studio-site-pages'

export const LINK_PROBLEM =
  'Start with / for a page on this site, https:// for another website, mailto: for email or tel: for a phone number.'

export function Label({
  htmlFor,
  children,
  optional,
  extra
}: {
  htmlFor?: string
  children: ReactNode
  optional?: boolean
  extra?: ReactNode
}) {
  const Tag = htmlFor ? 'label' : 'span'
  return (
    <div className="flex items-baseline justify-between gap-2">
      <Tag htmlFor={htmlFor} className="text-xs font-semibold text-neutral-700">
        {children}
        {optional && <span className="ml-1.5 font-normal text-neutral-400">optional</span>}
      </Tag>
      {extra}
    </div>
  )
}

export const Hint = ({ children, error }: { children: ReactNode; error?: boolean }) => (
  <p className={`text-xs leading-snug wrap-anywhere ${error ? 'text-red-700' : 'text-neutral-500'}`}>{children}</p>
)

export const Counter = ({ value, max }: { value: string; max: number }) => (
  <span className={`text-[11px] tabular-nums ${value.length >= max * 0.9 ? 'text-amber-700' : 'text-neutral-400'}`}>
    {value.length}/{max}
  </span>
)
