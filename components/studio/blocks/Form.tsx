'use client'

import { ContactBody } from '@/app/(public)/contact/_components/ContactBody'
import NewsletterForm from '@/app/(public)/subscribe/_components/NewsletterForm'
import { CampApplicationForm } from '@/app/(public)/camp-application/_components/CampApplicationForm'
import type { BlockProps } from '../types'

/** One of the site's forms, drawn as on its own page, with the wording that page has in Page Content. */
export function Form({ block, live }: BlockProps) {
  const form = block.variant.form
  if (form === 'newsletter')
    return (
      <div className="relative px-4 990:px-12 xl:px-4">
        <NewsletterForm content={live?.forms?.newsletter} />
      </div>
    )
  if (form === 'camp') return <CampApplicationForm content={live?.forms?.camp} />
  return <ContactBody content={live?.forms?.contact} />
}
