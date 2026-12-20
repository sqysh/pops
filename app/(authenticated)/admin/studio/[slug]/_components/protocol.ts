import type { PageDocument } from '@/lib/studio/document'

/*
 * The editor and its canvas (the page, drawn in an iframe so phone and tablet
 * widths are real) talk by postMessage, same origin only.
 */

export type BlockAction = 'up' | 'down' | 'duplicate' | 'hide' | 'delete'

export type ToCanvas =
  /** `readOnly`: a saved version shown from History, drawn as visitors saw it, with nothing to select. */
  | { kind: 'doc'; doc: PageDocument; readOnly?: boolean }
  | { kind: 'select'; id: string | null; scroll?: boolean }
  /** A drag from the library ended, wherever it ended. */
  | { kind: 'dragEnd' }

export type ToEditor =
  | { kind: 'ready' }
  | { kind: 'select'; id: string | null }
  | { kind: 'action'; action: BlockAction; id: string }
  | { kind: 'drop'; type: string; index: number }
  | { kind: 'key'; key: string; meta: boolean; shift: boolean }

/** The site header and footer, selected like blocks; they're on every page, so they aren't in the document. */
export const SITE_IDS = { header: 'site:header', footer: 'site:footer' } as const

/** Which of the site header or footer an id selects, if either. */
export const sitePartOf = (id: string | null) => (id === SITE_IDS.header ? 'header' : id === SITE_IDS.footer ? 'footer' : null)

/** The drag data type for a block dragged from the library onto the page. */
export const DRAG_TYPE = 'application/x-studio-block'

export function send(target: Window | null | undefined, message: ToCanvas | ToEditor) {
  target?.postMessage({ studio: message }, window.location.origin)
}

/** The Studio message in a postMessage event, or null for anything else. */
export function receive<T extends ToCanvas | ToEditor>(event: MessageEvent): T | null {
  if (event.origin !== window.location.origin) return null
  return (event.data as { studio?: T } | null)?.studio ?? null
}
