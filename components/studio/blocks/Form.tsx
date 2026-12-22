'use client'

import { ContactBody } from '@/app/(public)/contact/_components/ContactBody'
import NewsletterForm from '@/app/(public)/subscribe/_components/NewsletterForm'
import { CampApplicationForm } from '@/app/(public)/camp-application/_components/CampApplicationForm'
import type { BlockProps } from '../types'
import { askedQuestions } from '@/lib/schemas/camp-questions'

/** One of the site's forms, drawn as on its own page, in the wording typed into the block (a blank field keeps the usual wording). */
export function Form({ block }: BlockProps) {
  // the forms read their wording as stored fields, by id
  const wording = Object.entries(block.content)
    .filter(([, value]) => typeof value === 'string' && value.trim())
    .map(([id, value]) => ({ id, value }))
  const form = block.variant.form
  if (form === 'newsletter')
    return (
      <div className="relative px-4 990:px-12 xl:px-4">
        <NewsletterForm content={wording} />
      </div>
    )
  if (form === 'camp') return <CampApplicationForm content={wording} questions={askedQuestions(block.content.campQuestions)} />
  return <ContactBody content={wording} />
}
