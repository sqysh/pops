'use client'

import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/camp-application'
import { CampApplicationForm } from './_components/CampApplicationForm'

export default function CampApplicationClient({
  data
}: {
  data?: {
    content?: unknown
  } | null
}) {
  const { t } = pageCopy(data?.content, pageContent)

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

      <CampApplicationForm content={data?.content} />
    </main>
  )
}
