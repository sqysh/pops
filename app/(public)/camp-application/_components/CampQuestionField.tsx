import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { FormField, FormInput, FormSelect, FormTextarea } from '@/app/(public)/_components/form'
import type { CampApplicationFormInput } from '@/lib/schemas/camp-application.schema'
import { choicesOf, type CampQuestion } from '@/lib/schemas/camp-questions'
import type { pageCopy } from '@/lib/page-content/copy'

type Copy = ReturnType<typeof pageCopy>

/** One of the questions written in Studio: a short or long typed answer, or one to choose from a list. */
export function CampQuestionField({
  question,
  register,
  errors,
  copy
}: {
  question: CampQuestion
  register: UseFormRegister<CampApplicationFormInput>
  errors: FieldErrors<CampApplicationFormInput>
  copy: Copy
}) {
  const name = `answers.${question.id}` as const
  const choices = choicesOf(question)
  const error = (errors.answers as Record<string, { message?: string } | undefined> | undefined)?.[question.id]?.message

  return (
    <FormField label={question.question} required={question.required === 'yes'} hint={question.help || undefined} error={copy.msg(error)}>
      {choices.length ? (
        <FormSelect {...register(name)} defaultValue="">
          <option value="" disabled>
            {copy.t('camp_choice_placeholder')}
          </option>
          {choices.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
        </FormSelect>
      ) : question.kind === 'long' ? (
        <FormTextarea {...register(name)} rows={4} />
      ) : (
        <FormInput {...register(name)} type="text" />
      )}
    </FormField>
  )
}
