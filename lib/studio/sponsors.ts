/*
 * Sponsorship levels: each level can be limited to a number of sponsors or open
 * to anyone. Once a limited level has as many sponsors as spots, it is sold out
 * and stops asking for more.
 */

export const LIMITS = [['none', 'No limit'], ...Array.from({ length: 10 }, (_, i) => [String(i + 1), String(i + 1)] as const)] as const

/** "Amy", "Amy and Bob", "Amy, Bob and Cleo" */
export function joinNames(names: readonly string[]) {
  if (names.length < 2) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

export function levelStatus(level: { limit: string; sponsors: readonly string[] }, creditPrefix: string) {
  const sponsors = level.sponsors.map((s) => s.trim()).filter(Boolean)
  const spots = level.limit === 'none' ? Infinity : Number(level.limit)
  return {
    sponsors,
    soldOut: sponsors.length >= spots,
    /** "Generously sponsored by Amy and Bob", or blank before anyone has sponsored. */
    credit: sponsors.length ? [creditPrefix, joinNames(sponsors)].filter(Boolean).join(' ') : ''
  }
}
