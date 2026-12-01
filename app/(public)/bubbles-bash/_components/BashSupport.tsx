'use client'

import { motion } from 'framer-motion'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/bubbles-bash'
import { GOLD_TEXT } from './gold'

/** Sponsorship levels and underwriting opportunities. */
export function BashSupport({ content }: { content: unknown }) {
  const { t, list } = pageCopy(content, pageContent)

  // a credit ("Generously Sponsored by ...") marks an opportunity that has been taken
  const levels = [1, 2, 3].map((n) => ({
    key: n,
    name: t(`bash_level_${n}_name`),
    price: t(`bash_level_${n}_price`),
    availability: t(`bash_level_${n}_availability`),
    credit: t(`bash_level_${n}_credit`),
    description: t(`bash_level_${n}_description`),
    benefits: list(`bash_level_${n}_benefits`)
  }))

  const underwriters = [1, 2, 3, 4].map((n) => ({
    key: n,
    name: t(`bash_underwriter_${n}_name`),
    price: t(`bash_underwriter_${n}_price`),
    credit: t(`bash_underwriter_${n}_credit`),
    description: t(`bash_underwriter_${n}_description`)
  }))

  return (
    <motion.section
      id="support"
      aria-labelledby="support-heading"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="mt-32 relative scroll-mt-28"
    >
      <div className="max-w-3xl mx-auto text-center mb-16">
        <h2 id="support-heading" className={`text-4xl md:text-5xl font-bold mb-4 font-changa ${GOLD_TEXT}`}>
          {t('bash_support_heading')}
        </h2>
        <p className="text-xl md:text-2xl font-semibold text-white mb-6">{t('bash_support_subheading')}</p>
        <div
          aria-hidden="true"
          className="w-24 h-1 mx-auto rounded-full mb-10 bg-[linear-gradient(to_right,#d4af37,#f4d03f,#d4af37)] shadow-[0_0_10px_rgba(212,175,55,0.5)]"
        />
        <div className="space-y-4 text-gray-300 leading-relaxed text-base md:text-lg">
          {list('bash_support_intro').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </div>

      <h3 className="text-center font-changa text-3xl md:text-4xl font-bold text-gold mb-8">{t('bash_levels_heading')}</h3>
      <ul className="grid gap-6 lg:grid-cols-3 mb-20">
        {levels.map((level) => (
          <li
            key={level.key}
            className="flex flex-col rounded-2xl border border-gold/40 bg-white/5 px-6 py-8 text-center shadow-[0_0_25px_rgba(212,175,55,0.15)]"
          >
            <h4 className="font-changa text-2xl font-bold text-white">{level.name}</h4>
            <p className="mt-2 text-4xl font-bold text-gold-light">{level.price}</p>
            {level.availability && <p className="mt-3 text-sm uppercase tracking-widest text-gray-300">{level.availability}</p>}
            {level.credit && (
              <p className="mt-4 self-center rounded-full border border-gold/60 bg-gold/10 px-4 py-1.5 text-sm font-semibold text-gold-light">
                {level.credit}
              </p>
            )}
            {level.description && <p className="mt-5 text-gray-300 leading-relaxed">{level.description}</p>}
            <ul className="mt-6 space-y-2 text-left text-gray-200">
              {level.benefits.map((benefit, i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden="true" className="text-gold">
                    ✦
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <div className="max-w-3xl mx-auto text-center mb-8">
        <h3 className="font-changa text-3xl md:text-4xl font-bold text-gold mb-4">{t('bash_underwriting_heading')}</h3>
        <p className="text-gray-300 leading-relaxed text-base md:text-lg">{t('bash_underwriting_intro')}</p>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {underwriters.map((item) => (
          <li
            key={item.key}
            className="flex flex-col rounded-2xl border border-gold/40 bg-white/5 px-6 py-8 text-center shadow-[0_0_25px_rgba(212,175,55,0.15)]"
          >
            <h4 className="font-changa text-xl font-bold text-white">{item.name}</h4>
            <p className="mt-2 text-3xl font-bold text-gold-light">{item.price}</p>
            {item.credit && (
              <p className="mt-4 self-center rounded-full border border-gold/60 bg-gold/10 px-4 py-1.5 text-sm font-semibold text-gold-light">
                {item.credit}
              </p>
            )}
            <p className="mt-5 text-gray-300 leading-relaxed">{item.description}</p>
          </li>
        ))}
      </ul>
    </motion.section>
  )
}
