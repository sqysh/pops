/** Each circle's name on its cards and the color of its rule and amount: plain for Friends, richer up to the Maestro's Circle. */
export const CIRCLES = {
  friends: { label: 'Friends', rule: 'bg-white/60', amount: 'text-white' },
  patrons: { label: 'Patrons', rule: 'bg-blaze', amount: 'text-white' },
  benefactors: { label: 'Benefactors', rule: 'bg-[linear-gradient(90deg,#da0032,#e8b931)]', amount: 'text-white' },
  maestro: { label: 'Maestro’s Circle', rule: 'bg-[#e8b931]', amount: 'text-[#f0c95a]' }
} as const

export type Circle = keyof typeof CIRCLES
