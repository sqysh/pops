/* Finding the blocks on the canvas page and where they are on screen. */

export interface Rect {
  top: number
  left: number
  width: number
  height: number
}

/** Marks each block's wrapper, holding its id. */
export const BLOCK_ATTR = 'data-studio-block'
/** Marks the editor's own outlines and handle, which clicks and hovers pass over. */
export const UI_ATTR = 'data-studio-ui'
export const blockEls = () => [...document.querySelectorAll<HTMLElement>(`[${BLOCK_ATTR}]`)]
/** Marks the site header's and footer's wrappers ("header", "footer"), selected as site:header and site:footer. */
export const SITE_ATTR = 'data-studio-site'
export const blockEl = (id: string | null) =>
  !id
    ? null
    : id.startsWith('site:')
      ? document.querySelector<HTMLElement>(`[${SITE_ATTR}="${CSS.escape(id.slice(5))}"]`)
      : document.querySelector<HTMLElement>(`[${BLOCK_ATTR}="${CSS.escape(id)}"]`)
/** The block, or the site header or footer, an element is in, as a selection id. */
export const selectableOf = (el: Element) => {
  const block = el.closest(`[${BLOCK_ATTR}]`)
  if (block) return block.getAttribute(BLOCK_ATTR)
  const site = el.closest(`[${SITE_ATTR}]`)
  return site ? `site:${site.getAttribute(SITE_ATTR)}` : null
}
export const rectOf = (el: HTMLElement | null): Rect | null => {
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { top: r.top, left: r.left, width: r.width, height: r.height }
}
export const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b || (!!a && !!b && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height)

/** Where a block dropped at this height would go: before the first block whose middle is below it. */
export function dropIndex(y: number) {
  const els = blockEls()
  const at = els.findIndex((el) => {
    const r = el.getBoundingClientRect()
    return y < r.top + r.height / 2
  })
  return at === -1 ? els.length : at
}
