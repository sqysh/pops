'use client'

import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createCampApplication } from '@/lib/actions/camp-applications/createCampApplication'
import { FormWordsProvider } from '@/app/(public)/_components/form'
import {
  CampApplicationFormInput,
  CampApplicationFormValues,
  campSchemaFor,
  EMPTY_CAMP_APPLICATION,
  STEP_FIELDS
} from '@/lib/schemas/camp-application.schema'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/camp-application'
import { DAYS, FieldName } from '../_constants/camp-application.constants'
import { HoneypotField } from '@/app/(public)/_components/HoneypotField'
import { CampFormNav } from './CampFormNav'
import { CampSchedule } from './CampSchedule'
import { CampStepFields } from './CampStepFields'
import { CampStepper } from './CampStepper'
import { CampSuccess } from './CampSuccess'
import type { CampQuestion } from '@/lib/schemas/camp-questions'

/**
 * The camp application below its header: the week's schedule beside the steps of the form. Its wording is the camp
 * page's, and its last step asks the questions written in Studio after the instrument.
 */
export function CampApplicationForm({ content, questions = [] }: { content?: unknown; questions?: CampQuestion[] }) {
  const [step, setStep] = useState(1)
  const [direction, setDirection] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  // each question's answer is checked against that question
  const schema = useMemo(() => campSchemaFor(questions), [questions])

  const {
    register,
    control,
    handleSubmit,
    trigger,
    reset,
    setError,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<CampApplicationFormInput, unknown, CampApplicationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_CAMP_APPLICATION,
    mode: 'onTouched'
  })

  useEffect(() => {
    setValue('renderedAt', Date.now())
  }, [setValue])

  const copy = pageCopy(content, pageContent)
  const { t, msg } = copy

  const schedule = DAYS.map((day) => ({
    day,
    date: t(`camp_schedule_${day}_date`),
    time: t(`camp_schedule_${day}_time`),
    items: t(`camp_schedule_${day}_items`).split('\n').filter(Boolean)
  }))

  const goBack = () => {
    setDirection(-1)
    setStep((current) => current - 1)
  }

  const goNext = async () => {
    // a missing answer takes focus, so its message is read out
    const valid = await trigger(STEP_FIELDS[step as keyof typeof STEP_FIELDS], { shouldFocus: true })
    if (!valid) return

    setDirection(1)
    setStep((current) => current + 1)
  }

  const onSubmit = async (values: CampApplicationFormValues) => {
    const result = await createCampApplication(values)

    if (!result.success) {
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          setError(field as FieldName, { message: messages[0] })
        }
      }
      setError('root', { message: result.error ?? 'camp_error_generic' })
      return
    }

    reset(EMPTY_CAMP_APPLICATION)
    setSubmitted(true)
  }

  return (
    <div className="px-4 990:px-12 xl:px-4 py-12">
      <div className="max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 1590:max-w-7xl mx-auto">
        <div className="grid grid-cols-1 990:grid-cols-12 gap-px bg-white/10">
          <CampSchedule schedule={schedule} t={t} />

          <div className="990:col-span-9 bg-black flex flex-col">
            {submitted ? (
              <CampSuccess
                t={t}
                onReset={() => {
                  setSubmitted(false)
                  setStep(1)
                  setValue('renderedAt', Date.now())
                }}
              />
            ) : (
              <FormWordsProvider
                value={{
                  required: t('camp_sr_required'),
                  yes: t('camp_toggle_yes'),
                  no: t('camp_toggle_no'),
                  remaining: t('camp_sr_characters_remaining')
                }}
              >
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
                  <HoneypotField registration={register('website')} />
                  <CampStepper
                    step={step}
                    t={t}
                    onGoTo={(id) => {
                      setDirection(-1)
                      setStep(id)
                    }}
                  />

                  <CampStepFields
                    step={step}
                    direction={direction}
                    register={register}
                    control={control}
                    errors={errors}
                    copy={copy}
                    questions={questions}
                  />

                  <CampFormNav
                    step={step}
                    submitting={isSubmitting}
                    error={msg(errors.root?.message) || null}
                    t={t}
                    onBack={goBack}
                    onNext={goNext}
                  />
                </form>
              </FormWordsProvider>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
