'use client'

import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import Picture from '@/components/common/Picture'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/robyn-bell'

export const RobynBellClient = ({ data }: { data?: { content?: unknown } | null }) => {
  const { t } = pageCopy(data?.content, pageContent)

  return (
    <main id="main-content">
      <CompactPageHero
        homeLabel={t('robyn_bell_hero_home_crumb')}
        breadcrumbLabel={t('robyn_bell_sr_breadcrumb')}
        breadcrumb={t('robyn_bell_hero_breadcrumb')}
        eyebrow={t('robyn_bell_hero_eyebrow')}
        heading={t('robyn_bell_heading')}
        description={t('robyn_bell_subheading')}
      />

      <div className="relative min-h-dvh">
        <div
          className="absolute inset-0 w-full h-full bg-no-repeat bg-center bg-cover opacity-5"
          style={{ backgroundImage: `url('/images/robyn-2.png')`, backgroundAttachment: 'fixed' }}
          aria-hidden="true"
        />

        {/* Main Content */}
        <section aria-labelledby="robyn-bell-heading" className="relative z-10 px-4 990:px-12 xl:px-4 py-20 990:py-32">
          <div className="max-w-[320px] 430:max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 mx-auto">
            <div className="grid grid-cols-1 1200:grid-cols-12 gap-px items-start">
              {/* Main column */}
              <div className="1200:col-span-8 bg-black flex flex-col">
                {/* Image */}
                <div className="relative overflow-hidden">
                  <Picture
                    src="/images/robyn-2.png"
                    alt={t('robyn_bell_image_main_alt')}
                    className="w-full h-auto aspect-video object-cover"
                    priority={true}
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" aria-hidden="true" />
                </div>

                {/* Body */}
                <div className="px-6 430:px-10 py-10 flex flex-col gap-8">
                  <div>
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-6 h-px bg-blaze" aria-hidden="true" />
                      <span className="font-changa text-sm uppercase tracking-[0.25em] text-blaze-text">
                        {t('robyn_bell_bio_eyebrow')}
                      </span>
                    </div>
                    <h2 id="robyn-bell-heading" className="font-changa text-2xl 430:text-3xl text-white mb-6 leading-tight">
                      {t('robyn_bell_main_title')}
                    </h2>
                    <div className="w-8 h-px bg-blaze mb-8" aria-hidden="true" />
                  </div>

                  <div className="flex flex-col gap-5">
                    {[t('robyn_bell_p1'), t('robyn_bell_p2'), t('robyn_bell_p3'), t('robyn_bell_p4')]
                      .filter(Boolean)
                      .map((p, i) => (
                        <p
                          key={i}
                          className={`font-lato text-white text-sm 430:text-base leading-relaxed ${
                            i === 0 ? 'border-l-2 border-blaze pl-5' : ''
                          }`}
                        >
                          {p}
                        </p>
                      ))}
                  </div>

                  {/* Credentials */}
                  <div className="flex flex-col gap-3 border-t border-white/10 pt-8">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-6 h-px bg-blaze" aria-hidden="true" />
                      <span className="font-changa text-sm uppercase tracking-[0.25em] text-blaze-text">
                        {t('robyn_bell_credentials_eyebrow')}
                      </span>
                    </div>
                    <p className="font-changa text-sm tracking-wider text-sunburst uppercase leading-relaxed">
                      {t('robyn_bell_credentials')}
                    </p>
                    <p className="font-changa text-sm tracking-wider text-sunburst uppercase leading-relaxed">
                      {t('robyn_bell_roles')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <section aria-label={t('robyn_bell_sr_sidebar')} className="1200:col-span-4 bg-black">
                <div className="px-6 430:px-8 py-8 990:sticky 990:top-24 flex flex-col gap-6">
                  <div>
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-6 h-px bg-blaze" aria-hidden="true" />
                      <span className="font-changa text-sm uppercase tracking-[0.25em] text-blaze-text">
                        {t('robyn_bell_side_eyebrow')}
                      </span>
                    </div>
                    <h2 className="font-changa text-xl 430:text-2xl text-white mb-4 leading-tight">
                      {t('robyn_bell_side_title')}
                    </h2>
                    <div className="w-8 h-px bg-blaze mb-5" aria-hidden="true" />
                    <p className="font-lato text-white text-sm 430:text-base leading-relaxed border-l-2 border-blaze pl-5">
                      {t('robyn_bell_side_p1')}
                    </p>
                  </div>

                  {/* Portrait */}
                  <div className="relative overflow-hidden border border-white/10">
                    <Picture
                      src="/images/robyn-2.png"
                      alt={t('robyn_bell_image_portrait_alt')}
                      className="w-full h-auto object-cover"
                      priority={false}
                    />
                    <div className="h-0.5 bg-blaze" aria-hidden="true" />
                  </div>
                </div>
              </section>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
