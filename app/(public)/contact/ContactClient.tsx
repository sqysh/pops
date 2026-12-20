'use client'

import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/contact'
import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import { ContactBody } from './_components/ContactBody'

export const ContactClient = ({ data }: { data?: { content?: unknown } | null }) => {
  const content = data?.content
  const { t } = pageCopy(content, pageContent)

  return (
    <main id="main-content">
      <CompactPageHero
        homeLabel={t('contact_hero_home_crumb')}
        breadcrumbLabel={t('contact_sr_breadcrumb')}
        breadcrumb={t('contact_hero_breadcrumb')}
        eyebrow={t('contact_hero_overline')}
        heading={t('contact_form_heading')}
        description={t('contact_hero_description')}
      />

      <ContactBody content={content} />
    </main>
  )
}
