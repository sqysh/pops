/*
 * The gala theme's shared styles (Bubbles Bash). Copied from the original page
 * so Studio does not depend on files that go away once the page moves over.
 */

/** Gold gradient text used for headings. */
export const GOLD_TEXT =
  'bg-[linear-gradient(135deg,var(--color-gold)_0%,var(--color-gold-light)_25%,var(--color-gold)_50%,var(--color-gold-deep)_75%,var(--color-gold)_100%)] bg-clip-text text-transparent drop-shadow-[0_2px_8px_color-mix(in_srgb,var(--color-gold)_40%,transparent)]'

/** The big gold call-to-action button. Add size and spacing where it is used. */
export const GOLD_BUTTON =
  'inline-flex items-center justify-center font-semibold tracking-wide text-gold-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-black bg-[linear-gradient(135deg,var(--color-gold),var(--color-gold-light),var(--color-gold))] shadow-[0_4px_20px_color-mix(in_srgb,var(--color-gold)_40%,transparent),inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.2)]'

/** The outlined companion to the gold button. */
export const GOLD_OUTLINE_BUTTON =
  'inline-flex items-center justify-center border-2 border-gold font-semibold tracking-wide text-gold-light bg-black/40 backdrop-blur-sm transition-colors hover:bg-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-black'

export const GOLD_FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-black'

/** The short gold bar under section headings. */
export const GOLD_BAR =
  'w-24 h-1 mx-auto mb-10 bg-[linear-gradient(to_right,var(--color-gold),var(--color-gold-light),var(--color-gold))] shadow-[0_0_10px_color-mix(in_srgb,var(--color-gold)_50%,transparent)]'

/** The thin gold rule that fades out at both ends. */
export const GOLD_RULE = 'w-32 h-0.5 mx-auto bg-[linear-gradient(to_right,transparent,var(--color-gold),transparent)] shadow-[0_0_10px_color-mix(in_srgb,var(--color-gold)_50%,transparent)]'

/** Words read aloud after a link that opens in a new tab. */
export const NEW_TAB = '(opens in new tab)'
