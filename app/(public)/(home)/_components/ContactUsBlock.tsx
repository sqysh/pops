'use client'

import Link from 'next/link'
import { ArrowRightIcon, Mail, MapPin, Phone } from 'lucide-react'
import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter, stagger } from '@/lib/constants/motion'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/home'

const ICONS = { email: Mail, phone: Phone, address: MapPin }

export interface ContactMethod {
  kind: keyof typeof ICONS
  title: string
  description: string
  detail: string
  href: string
}

/** Wording in place of the home page's, from Studio's Contact block (three cards). */
export interface ContactCardsText {
  id: string
  eyebrow: string
  heading: string
  subheading: string
  methods: ContactMethod[]
  button: { label: string; href: string } | null
  image: string
}

/** The home page's "Have A Question?!": email, phone and address as three cards over a photo, then a button to the contact page. */
export const ContactUsBlock = ({ content, text }: { content?: unknown; text?: ContactCardsText }) => {
  const { t } = pageCopy(content, pageContent)
  const headingId = text?.id ?? 'contact-heading'
  const button = text ? text.button : { label: t('question_buttonText'), href: '/contact' }
  const methods: ContactMethod[] = text?.methods ?? [
    {
      kind: 'email',
      title: t('question_email_title'),
      description: t('question_email_description'),
      detail: t('question_email_detail'),
      href: t('question_email_href')
    },
    {
      kind: 'phone',
      title: t('question_phone_title'),
      description: t('question_phone_description'),
      detail: t('question_phone_detail'),
      href: t('question_phone_href')
    },
    {
      kind: 'address',
      title: t('question_address_title'),
      description: t('question_address_description'),
      detail: t('question_address_detail'),
      href: t('question_address_href')
    }
  ]

  return (
    <div className="relative overflow-hidden">
      {/* Parallax backgrounds */}
      <div
        className="absolute inset-0 block"
        aria-hidden="true"
        style={{
          backgroundImage: `url('${text?.image ?? '/images/home-question.webp'}')`,
          backgroundAttachment: 'fixed',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      <div className="absolute inset-0 bg-black/70" aria-hidden="true" />
      <div className="absolute inset-0 bg-linear-to-t from-black via-transparent to-black" aria-hidden="true" />

      <section aria-labelledby={headingId} className="relative z-10 px-4 990:px-12 xl:px-4 py-28 990:py-40">
        <div className="max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 1590:max-w-7xl mx-auto w-full">
          {/* Section header */}
          <motion.div
            initial={{ y: 12 }}
            whileInView={{ y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={enter()}
            className="flex flex-col items-center text-center mb-16 430:mb-20"
          >
            {(text?.eyebrow ?? t('question_eyebrow')) && (
              <p className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text mb-4">{text?.eyebrow ?? t('question_eyebrow')}</p>
            )}
            <div className="flex items-center gap-3 430:gap-4 justify-center mb-4">
              <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
              <h2 id={headingId} className="font-changa text-3xl 430:text-4xl 990:text-5xl text-white leading-none">
                {text?.heading ?? t('question_heading')}
              </h2>
              <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
            </div>
            <div className="w-16 h-px bg-blaze mx-auto mt-2 mb-6" aria-hidden="true" />
            {(text?.subheading ?? t('question_subheading')) && (
              <p className="font-lato text-white/80 text-sm 430:text-base max-w-xl leading-relaxed">{text?.subheading ?? t('question_subheading')}</p>
            )}
          </motion.div>

          {/* Contact methods */}
          <ul
            role="list"
            aria-label={t('question_methods_label')}
            className="grid grid-cols-1 990:grid-cols-3 gap-px bg-white/10 mb-16 430:mb-20"
          >
            {methods.map((method, index) => {
              const Icon = ICONS[method.kind]
              return (
                <motion.li
                  key={index}
                  initial={{ y: 12 }}
                  whileInView={{ y: 0 }}
                  viewport={REVEAL_VIEWPORT}
                  transition={enter(stagger(index))}
                  className="bg-black/60 backdrop-blur-sm p-6 430:p-8 flex flex-col gap-5 group"
                >
                  {/* Icon + title row */}
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 430:w-12 430:h-12 border border-blaze/30 bg-blaze/10 flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <Icon className="w-4 h-4 430:w-5 430:h-5 text-blaze-text" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-changa text-white text-base 430:text-lg leading-tight">{method.title}</h3>
                      <p className="font-lato text-white/80 text-sm 430:text-sm mt-0.5">{method.description}</p>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="w-full h-px bg-white/10" aria-hidden="true" />

                  {/* Detail link */}

                  <a
                    href={method.href}
                    aria-label={t('question_method_link_label', { title: method.title, detail: method.detail })}
                    className="font-lato text-white/90 hover:text-blaze-text text-sm 430:text-base whitespace-pre-line leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black border-l-2 border-blaze/30 group-hover:border-blaze pl-4 transition-all duration-300"
                  >
                    {method.detail}
                  </a>
                </motion.li>
              )
            })}
          </ul>

          {/* CTA */}
          {button && (
          <motion.div
            initial={{ y: 12 }}
            whileInView={{ y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={enter(0.1)}
            className="flex justify-center"
          >
            <Link
              href={button.href}
              aria-label={text ? undefined : t('question_button_link_label', { button: button.label })}
              className="group inline-flex items-center gap-3 bg-blaze hover:bg-blazehover text-white px-8 430:px-10 py-4 font-changa uppercase tracking-widest text-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <span>{button.label}</span>
              <ArrowRightIcon className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>
          </motion.div>
          )}
        </div>
      </section>
    </div>
  )
}
