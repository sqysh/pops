/** How each recurring gift bills: every month, every three months, or once a year, and how many months' worth it is. */
export const CADENCE = {
  monthly: { interval: 'month', count: 1, months: 1, word: 'monthly', per: '/mo', label: 'Monthly' },
  quarterly: { interval: 'month', count: 3, months: 3, word: 'quarterly', per: '/qtr', label: 'Quarterly' },
  yearly: { interval: 'year', count: 1, months: 12, word: 'yearly', per: '/yr', label: 'Yearly' }
} as const

export type Frequency = keyof typeof CADENCE
