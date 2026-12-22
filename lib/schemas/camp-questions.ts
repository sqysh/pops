/*
 * The camp application's own questions: the ones after the instrument on its
 * last step, which Robyn writes in Studio (the Form block's Camp questions).
 * The form draws them, and the server checks each answer against the
 * questions on the published page, so a changed question never takes a stale
 * answer.
 */

export const QUESTION_KINDS = [
  ['short', 'Short answer'],
  ['long', 'Long answer'],
  ['choice', 'Pick one'],
  ['level', 'Skill level'],
  ['yesno', 'Yes or no']
] as const

export type QuestionKind = (typeof QUESTION_KINDS)[number][0]

export interface CampQuestion {
  id: string
  question: string
  kind: QuestionKind
  /** For Pick one: the choices, one a line. */
  choices: string[]
  required: 'yes' | 'no'
  /** A line under the question, to explain it. */
  help: string
}

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const

/** The answers a question offers, or none for a typed answer. */
export const choicesOf = (q: CampQuestion): readonly string[] =>
  q.kind === 'level' ? SKILL_LEVELS : q.kind === 'yesno' ? ['Yes', 'No'] : q.kind === 'choice' ? q.choices.map((c) => c.trim()).filter(Boolean) : []

/** The questions as stored in the block, keeping only those with words. */
export const askedQuestions = (stored: unknown): CampQuestion[] =>
  (Array.isArray(stored) ? (stored as CampQuestion[]) : []).filter((q) => q && typeof q.question === 'string' && q.question.trim())

const MAX = { short: 300, long: 2000 } as const

/**
 * What's wrong with the answers, by question id, as page content message ids
 * (camp-application page, 'Form Messages'). Empty when they're all fine.
 */
export function answerProblems(questions: CampQuestion[], answers: Record<string, string | undefined>): Record<string, string> {
  const problems: Record<string, string> = {}
  for (const q of questions) {
    const answer = (answers[q.id] ?? '').trim()
    const choices = choicesOf(q)
    if (!answer) {
      if (q.required === 'yes') problems[q.id] = 'camp_error_question_required'
    } else if (choices.length && !choices.includes(answer)) problems[q.id] = 'camp_error_choice_invalid'
    else if (answer.length > (q.kind === 'long' ? MAX.long : MAX.short)) problems[q.id] = 'camp_error_too_long'
  }
  return problems
}

/** The answered questions, worded as they were asked, for the application's record. */
export const answeredList = (questions: CampQuestion[], answers: Record<string, string | undefined>) =>
  questions.map((q) => ({ question: q.question.trim(), answer: (answers[q.id] ?? '').trim() })).filter((a) => a.answer)
