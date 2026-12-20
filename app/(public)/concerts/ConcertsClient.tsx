'use client'

import { CueBoxEvent, CueBoxEventInstance } from '@/types/cuebox.types'
import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import { CalloutBox } from '@/app/(public)/_components/CalloutBox'
import { FooterLine } from '@/app/(public)/_components/FooterLine'
import { pageCopy } from '@/lib/page-content/copy'
import { publicUrlProblem } from '@/lib/page-content/url'
import { pageContent } from '@/lib/constants/page-content/concerts'
import { ComingSoon } from './_components/ComingSoon'
import { ConcertList } from './_components/ConcertList'

type Props = {
  events: CueBoxEvent[]
  instances: CueBoxEventInstance[]
  loadFailed: boolean
  concertsPageLive: boolean
  content: unknown
}

export default function ConcertsClient({ events, instances, loadFailed, concertsPageLive, content }: Props) {
  const { t, list } = pageCopy(content, pageContent)

  if (!concertsPageLive) return <ComingSoon content={content} />

  const phone = t('concerts_footer_phone')
  // only a real public link gets a button; blank, malformed or admin-only links show none
  const packagesUrl = publicUrlProblem(t('concerts_intro_button_url')) ? '' : t('concerts_intro_button_url')

  return (
    <main id="main-content" className="min-h-screen bg-bg-dark text-text-dark">
      <CompactPageHero
        homeLabel={t('concerts_hero_home_crumb')}
        breadcrumbLabel={t('concerts_sr_breadcrumb')}
        breadcrumb={t('concerts_hero_breadcrumb')}
        eyebrow={t('concerts_hero_overline')}
        heading={t('concerts_hero_title')}
        description={t('concerts_hero_description')}
      />

      <CalloutBox
        id="concerts-intro-heading"
        heading={t('concerts_intro_heading')}
        paragraphs={list('concerts_intro_paragraphs')}
        buttons={packagesUrl ? [{ label: t('concerts_intro_button'), href: packagesUrl }] : []}
        newTab={t('concerts_sr_new_tab')}
      />

      <ConcertList
        concerts={events.map((event) => ({ event, instances: instances.filter((i) => i.eventId === event.id) }))}
        failed={loadFailed}
        content={content}
      />

      <FooterLine
        label={t('concerts_footer_label')}
        links={[
          { label: t('concerts_footer_home'), href: '/' },
          { label: t('concerts_footer_donate'), href: '/donate' },
          { label: phone, href: `tel:${phone.replace(/\D/g, '')}` }
        ]}
      />
    </main>
  )
}
