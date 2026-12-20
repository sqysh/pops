/*
 * The gala theme's shared styles (Bubbles Bash). Copied from the original page
 * so Studio does not depend on files that go away once the page moves over.
 */

/** Gold gradient text used for headings. */
export const GOLD_TEXT =
  'bg-[linear-gradient(135deg,#d4af37_0%,#f4d03f_25%,#d4af37_50%,#c9a961_75%,#d4af37_100%)] bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(212,175,55,0.4)]'

/** The big gold call-to-action button. Add size and spacing where it is used. */
export const GOLD_BUTTON =
  'inline-flex items-center justify-center font-semibold tracking-wide text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black bg-[linear-gradient(135deg,rgba(212,175,55,0.9),rgba(244,208,63,0.95),rgba(201,169,97,0.9))] shadow-[0_4px_20px_rgba(212,175,55,0.4),inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.2)]'

/** The outlined companion to the gold button. */
export const GOLD_OUTLINE_BUTTON =
  'inline-flex items-center justify-center border-2 border-gold font-semibold tracking-wide text-gold-light bg-black/40 backdrop-blur-sm transition-colors hover:bg-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black'

export const GOLD_FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black'

/** The short gold bar under section headings. */
export const GOLD_BAR =
  'w-24 h-1 mx-auto mb-10 bg-[linear-gradient(to_right,#d4af37,#f4d03f,#d4af37)] shadow-[0_0_10px_rgba(212,175,55,0.5)]'

/** The thin gold rule that fades out at both ends. */
export const GOLD_RULE = 'w-32 h-0.5 mx-auto bg-[linear-gradient(to_right,transparent,#d4af37,transparent)] shadow-[0_0_10px_rgba(212,175,55,0.5)]'

/** Words read aloud after a link that opens in a new tab. */
export const NEW_TAB = '(opens in new tab)'
