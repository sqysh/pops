/* Fields several blocks share. */

export const eyebrow = { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' } as const
export const intro = { key: 'intro', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'Short intro (optional)' } as const
export const heading = (max = 60) => ({ key: 'heading', kind: 'text', label: 'Heading', max }) as const
export const optionalHeading = (max = 60) => ({ key: 'heading', kind: 'text', label: 'Heading', max, optional: true, placeholder: 'Heading (optional)' }) as const
