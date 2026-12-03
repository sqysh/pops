'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/app/lib/constants/motion'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/bubbles-bash'
import { GOLD_TEXT } from './gold'
import { supportUrlFrom } from './links'

const CARD =
  'relative flex flex-col border border-gold/40 bg-white/5 px-6 py-8 text-center shadow-[0_0_25px_rgba(212,175,55,0.15)]'

/** With a link the whole box is clickable: the name's link stretches over it, so a screen reader hears just the name. */
const CLICKABLE_CARD =
  'transition-colors hover:border-gold hover:bg-white/10 focus-within:border-gold focus-within:ring-2 focus-within:ring-yellow-400 focus-within:ring-offset-2 focus-within:ring-offset-black'

/** The box's name, linked when there is somewhere to send sponsors. */
function CardName({ name, url, newTab }: { name: string; url: string; newTab: string }) {
  if (!url) return name
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 focus-visible:outline-none">
      {name}
      <span className="sr-only"> {newTab}</span>
    </a>
  )
}

/** "Become a Sponsor" at the foot of an available box. A taken box (one with a credit) leaves it off. */
function CardButton({ text, show }: { text: string; show: boolean }) {
  if (!show || !text) return null
  return (
    <span aria-hidden="true" className="mt-auto pt-6 font-changa text-sm uppercase tracking-widest text-gold-light">
      {text} →
    </span>
  )
}

/** Sponsorship levels and underwriting opportunities. */
export function BashSupport({ content }: { content: unknown }) {
  const { t, list } = pageCopy(content, pageContent)
  const supportUrl = supportUrlFrom(t)
  const cardClass = `${CARD} ${supportUrl ? CLICKABLE_CARD : ''}`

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
      viewport={REVEAL_VIEWPORT}
      transition={enter()}
      className="mt-32 relative scroll-mt-28"
    >
      <div className="max-w-3xl mx-auto text-center mb-16">
        <h2 id="support-heading" className={`text-4xl md:text-5xl font-bold mb-4 font-changa ${GOLD_TEXT}`}>
          {t('bash_support_heading')}
        </h2>
        <p className="text-xl md:text-2xl font-semibold text-white mb-6">{t('bash_support_subheading')}</p>
        <div
          aria-hidden="true"
          className="w-24 h-1 mx-auto mb-10 bg-[linear-gradient(to_right,#d4af37,#f4d03f,#d4af37)] shadow-[0_0_10px_rgba(212,175,55,0.5)]"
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
          <li key={level.key} className={cardClass}>
            <h4 className="font-changa text-2xl font-bold text-white">
              <CardName name={level.name} url={supportUrl} newTab={t('bash_sr_new_tab')} />
            </h4>
            <p className="mt-2 text-4xl font-bold text-gold-light">{level.price}</p>
            {level.availability && <p className="mt-3 text-sm uppercase tracking-widest text-gray-300">{level.availability}</p>}
            {level.credit && (
              <p className="mt-4 self-center border border-gold/60 bg-gold/10 px-4 py-1.5 text-sm font-semibold text-gold-light">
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
            <CardButton text={t('bash_level_button')} show={!!supportUrl && !level.credit} />
          </li>
        ))}
      </ul>

      <div className="max-w-3xl mx-auto text-center mb-8">
        <h3 className="font-changa text-3xl md:text-4xl font-bold text-gold mb-4">{t('bash_underwriting_heading')}</h3>
        <p className="text-gray-300 leading-relaxed text-base md:text-lg">{t('bash_underwriting_intro')}</p>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {underwriters.map((item) => (
          <li key={item.key} className={cardClass}>
            <h4 className="font-changa text-xl font-bold text-white">
              <CardName name={item.name} url={supportUrl} newTab={t('bash_sr_new_tab')} />
            </h4>
            <p className="mt-2 text-3xl font-bold text-gold-light">{item.price}</p>
            {item.credit && (
              <p className="mt-4 self-center border border-gold/60 bg-gold/10 px-4 py-1.5 text-sm font-semibold text-gold-light">
                {item.credit}
              </p>
            )}
            <p className="mt-5 text-gray-300 leading-relaxed">{item.description}</p>
            <CardButton text={t('bash_underwriter_button')} show={!!supportUrl && !item.credit} />
          </li>
        ))}
      </ul>
    </motion.section>
  )
}
