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

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const word = (n: number) => WORDS[n] ?? String(n)

/**
 * A level's sponsors, whether it's full, its credit line, and what to say about
 * its spots: the wording typed for it until someone sponsors, then a count
 * that keeps itself up to date ("Three of four still available", "Fully sponsored").
 */
export function levelStatus(level: { limit: string; sponsors: readonly string[]; availability?: string }, creditPrefix: string) {
  const sponsors = level.sponsors.map((s) => s.trim()).filter(Boolean)
  const spots = level.limit === 'none' ? Infinity : Number(level.limit)
  const soldOut = sponsors.length >= spots
  const left = spots - sponsors.length
  const availability = !sponsors.length || spots === Infinity
    ? (level.availability ?? '')
    : soldOut
      ? 'Fully sponsored'
      : `${word(left).replace(/^./, (c) => c.toUpperCase())} of ${word(spots)} still available`
  return {
    sponsors,
    soldOut,
    availability,
    /** "Generously sponsored by Amy and Bob", or blank before anyone has sponsored. */
    credit: sponsors.length ? [creditPrefix, joinNames(sponsors)].filter(Boolean).join(' ') : ''
  }
}
