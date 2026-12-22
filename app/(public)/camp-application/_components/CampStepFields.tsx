import { useEffect, useRef } from 'react'
import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'
import { AnimatePresence, motion } from 'framer-motion'
import { variants } from '@/lib/constants/camp-application.constants'
import { FormField, FormInput, FormSelect, FormToggle } from '@/app/(public)/_components/form'
import { CampApplicationFormInput, CampApplicationFormValues, SKILL_LEVELS } from '@/lib/schemas/camp-application.schema'
import { COLS, LAST_STEP, STEP_ROWS } from '../_constants/camp-application.constants'
import type { pageCopy } from '@/lib/page-content/copy'

type Copy = ReturnType<typeof pageCopy>

interface Props {
  step: number
  /** 1 going forward, -1 going back: which way the step slides. */
  direction: number
  register: UseFormRegister<CampApplicationFormInput>
  control: Control<CampApplicationFormInput, unknown, CampApplicationFormValues>
  errors: FieldErrors<CampApplicationFormInput>
  copy: Copy
}

/** The current step's fields, sliding in from the side as the applicant moves through the form. */
export function CampStepFields({ step, direction, register, control, errors, copy }: Props) {
  const { t, msg } = copy
  // after the first step, each new step's heading takes focus, so a screen reader hears that the step changed
  const moved = useRef(false)
  useEffect(() => {
    if (step !== 1) moved.current = true
  }, [step])
  return (
    <div className="p-5 990:p-8 min-h-90">
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.22, ease: 'easeInOut' }}
          className="flex flex-col gap-5"
        >
          <h2
            ref={(el) => {
              if (el && moved.current) el.focus()
            }}
            tabIndex={-1}
            className="font-changa text-2xl text-white focus:outline-none"
          >
            {t(`camp_step_${step}_heading`)}
          </h2>

          {STEP_ROWS[step].map((row, i) => (
            <div key={i} className={`grid gap-4 ${COLS[row.length]}`}>
              {row.map((field) => (
                <FormField
                  key={field.name}
                  label={t(`${field.copyId}_label`)}
                  required={field.required}
                  error={msg(errors[field.name]?.message)}
                >
                  {field.select ? (
                    <FormSelect {...register(field.name)}>
                      <option value="" disabled>
                        {t('camp_level_placeholder')}
                      </option>
                      {SKILL_LEVELS.filter(Boolean).map((option) => (
                        <option key={option} value={option}>
                          {t(`camp_level_${option.toLowerCase()}`)}
                        </option>
                      ))}
                    </FormSelect>
                  ) : (
                    <FormInput
                      {...register(field.name)}
                      type={field.type ?? 'text'}
                      autoComplete={field.autoComplete}
                      placeholder={field.placeholder ? t(`${field.copyId}_placeholder`) : undefined}
                    />
                  )}
                </FormField>
              ))}
            </div>
          ))}

          {step === LAST_STEP && (
            <Controller
              name="consent"
              control={control}
              render={({ field, fieldState }) => (
                <FormToggle
                  label={t('camp_consent_label')}
                  value={field.value}
                  onChange={field.onChange}
                  error={msg(fieldState.error?.message)}
                />
              )}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
