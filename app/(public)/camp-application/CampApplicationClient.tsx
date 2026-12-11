'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createCampApplication } from '@/app/lib/actions/camp-applications/createCampApplication'
import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import { FormWordsProvider } from '@/app/(public)/_components/form'
import {
  CampApplicationFormInput,
  CampApplicationFormValues,
  campApplicationSchema,
  EMPTY_CAMP_APPLICATION,
  STEP_FIELDS
} from '@/app/lib/schemas/camp-application.schema'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/camp-application'
import { DAYS, FieldName } from './_constants/camp-application.constants'
import { HoneypotField } from '@/app/(public)/_components/HoneypotField'
import { CampFormNav } from './_components/CampFormNav'
import { CampSchedule } from './_components/CampSchedule'
import { CampStepFields } from './_components/CampStepFields'
import { CampStepper } from './_components/CampStepper'
import { CampSuccess } from './_components/CampSuccess'

export default function CampApplicationClient({
  data
}: {
  data?: {
    content?: unknown
  } | null
}) {
  const [step, setStep] = useState(1)
  const [direction, setDirection] = useState(1)
  const [submitted, setSubmitted] = useState(false)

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
    resolver: zodResolver(campApplicationSchema),
    defaultValues: EMPTY_CAMP_APPLICATION,
    mode: 'onTouched'
  })

  useEffect(() => {
    setValue('renderedAt', Date.now())
  }, [setValue])

  const copy = pageCopy(data?.content, pageContent)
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
    const valid = await trigger(STEP_FIELDS[step as keyof typeof STEP_FIELDS])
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
    <main id="main-content">
      <CompactPageHero
        homeLabel={t('camp_hero_home_crumb')}
        breadcrumbLabel={t('camp_sr_breadcrumb')}
        eyebrow={t('camp_hero_overline')}
        breadcrumb={t('camp_hero_breadcrumb')}
        heading={t('camp_hero_heading')}
        description={t('camp_hero_description')}
      />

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
    </main>
  )
}
