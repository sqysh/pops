/* Fields several blocks share. */

export const eyebrow = { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' } as const
export const intro = { key: 'intro', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'Short intro (optional)' } as const
export const heading = (max = 60) => ({ key: 'heading', kind: 'text', label: 'Heading', max }) as const
export const optionalHeading = (max = 60) => ({ key: 'heading', kind: 'text', label: 'Heading', max, optional: true, placeholder: 'Heading (optional)' }) as const

/** The small icons a card or a number can carry. The first option is none. */
export const ICONS = [
  ['', 'No icon'], ['music', 'Music'], ['ticket', 'Ticket'], ['heart', 'Heart'], ['users', 'People'], ['megaphone', 'Megaphone'], ['award', 'Award'],
  ['gift', 'Gift'], ['star', 'Star'], ['mic', 'Microphone'], ['graduation', 'Graduation'], ['calendar', 'Calendar'], ['pin', 'Map pin'],
  ['eye', 'Eye'], ['book', 'Book'], ['globe', 'Globe'], ['trending', 'Rising chart']
] as const

/** For blocks drawn as panels: two panels side by side, two thirds and one third, share a row; anything else takes the full width. */
export const panelWidth = { key: 'width', label: 'Width', options: [['full', 'Full width'], ['wide', 'Two thirds'], ['narrow', 'One third']] } as const
