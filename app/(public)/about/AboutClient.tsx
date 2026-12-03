'use client'

import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import Picture from '@/components/common/Picture'
import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter, stagger } from '@/app/lib/constants/motion'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/about'

export const AboutClient = ({ data }: { data?: unknown }) => {
  const { t } = pageCopy(data, pageContent)

  const bodyParagraphs = [t('about_paragraph_1'), t('about_paragraph_2'), t('about_paragraph_3'), t('about_paragraph_4')].filter(
    Boolean
  )

  const additionalDetails = ['about_detail_1', 'about_detail_2', 'about_detail_3']
    .map((id) => ({ id, value: t(id) }))
    .filter((detail) => detail.value)

  return (
    <main id="main-content">
      <CompactPageHero
        homeLabel={t('about_hero_home_crumb')}
        breadcrumbLabel={t('about_sr_breadcrumb')}
        breadcrumb={t('about_hero_breadcrumb')}
        eyebrow={t('about_hero_eyebrow')}
        heading={t('about_hero_heading')}
        description={t('about_aside_subheading')}
      />

      <div className="relative min-h-dvh px-4 990:px-12 xl:px-4">
        {/* Main content */}
        <section aria-labelledby="scholarships-heading" className="relative z-10 py-20 990:py-32">
          <div className="max-w-[320px] 430:max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 mx-auto grid grid-cols-1 1200:grid-cols-12 gap-px bg-white/10">
            {/* Sidebar */}
            <section
              aria-label={t('about_sr_sidebar')}
              className="order-2 1200:order-1 1200:col-span-4 bg-black p-7 430:p-10 flex flex-col gap-8"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-6 h-px bg-blaze" aria-hidden="true" />
                  <span className="font-changa text-sm uppercase tracking-[0.25em] text-blaze-text">
                    {t('about_aside_eyebrow')}
                  </span>
                </div>
                <h2 id="about-heading" className="font-changa text-2xl 430:text-3xl text-white leading-tight mb-4">
                  {t('about_aside_heading')}
                </h2>
                <div className="w-8 h-px bg-blaze mb-6" aria-hidden="true" />
                <p className="font-lato text-white text-sm 430:text-base leading-relaxed border-l-2 border-blaze pl-5">
                  {t('about_aside_paragraph')}
                </p>
              </div>

              {/* Conductor portrait */}
              <div className="border border-white/10">
                <Picture
                  src="/images/about-1.jpg"
                  alt={t('about_image_alt')}
                  className="w-full h-auto object-contain"
                  priority={false}
                />
                <div className="h-0.5 bg-blaze" aria-hidden="true" />
              </div>

              {/* Additional details */}
              {additionalDetails.length > 0 && (
                <ul role="list" aria-label={t('about_sr_highlights')} className="flex flex-col divide-y divide-white/10">
                  {additionalDetails.map((detail) => (
                    <li key={detail.id} className="py-3 font-changa text-sm font-medium tracking-widest text-sunburst uppercase">
                      {detail.value}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Body */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={enter(0.05)}
              className="order-1 1200:order-2 1200:col-span-8 bg-black p-7 430:p-10 990:p-14"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-6 h-px bg-blaze" aria-hidden="true" />
                <span className="font-changa text-sm uppercase tracking-[0.25em] text-blaze-text">
                  {t('about_story_eyebrow')}
                </span>
              </div>

              <div className="flex flex-col gap-6">
                {bodyParagraphs.map((paragraph, index) => (
                  <motion.p
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={REVEAL_VIEWPORT}
                    transition={enter(stagger(index))}
                    className={`font-lato text-white text-sm 430:text-base leading-relaxed ${
                      index === 0 ? 'border-l-2 border-blaze pl-5 text-white/80' : ''
                    }`}
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </main>
  )
}
