/** The website's three groups of people, each with its own page and profile address. */
export const GROUPS = [
  { key: 'MUSICIAN', label: 'Musicians', one: 'Musician', folder: 'musicians' },
  { key: 'BOARD_MEMBER', label: 'Board', one: 'Board member', folder: 'board-members' },
  { key: 'STAFF', label: 'Staff', one: 'Staff', folder: 'staff' }
] as const

export type Group = (typeof GROUPS)[number]['key']

export const groupOf = (key: string) => GROUPS.find((g) => g.key === key) ?? GROUPS[0]
