'use client'

import { motion } from 'framer-motion'
import { Home, ArrowLeft, Music, ArrowRightIcon } from 'lucide-react'
import Link from 'next/link'
import { containerVariants, itemVariants } from '@/lib/constants/motion'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/not-found'
import { LinkBody } from '@/components/common/LinkBody'

export default function NotFoundClient({ content }: { content: unknown }) {
  const { t } = pageCopy(content, pageContent)

  return (
    <main id="main-content" className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="relative">
        <motion.div
          className="relative z-10 text-center max-w-[320px] 430:max-w-lg mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Icon */}
          <motion.div className="mb-8 flex justify-center" variants={itemVariants} aria-hidden="true">
            <div className="w-16 h-16 border border-blaze/30 bg-blaze/10 flex items-center justify-center">
              <Music className="w-7 h-7 text-blaze-text" />
            </div>
          </motion.div>

          {/* 404 */}
          <motion.div className="mb-4" variants={itemVariants}>
            <span
              className="font-changa text-[6rem] 430:text-[8rem] leading-none text-white/10 block before:content-['404']"
              aria-hidden="true"
            />
          </motion.div>

          {/* Heading */}
          <motion.div className="mb-8" variants={itemVariants}>
            <div className="flex items-center gap-3 430:gap-4 justify-center mb-4">
              <div className="w-8 430:w-12 h-px bg-blaze shrink-0" aria-hidden="true" />
              <h1 className="font-changa text-2xl 430:text-3xl text-white leading-tight">{t('nf_heading')}</h1>
              <div className="w-8 430:w-12 h-px bg-blaze shrink-0" aria-hidden="true" />
            </div>
            <div className="w-12 h-px bg-blaze mx-auto mb-6" aria-hidden="true" />
            <p className="font-lato text-sm 430:text-base text-white/50 leading-relaxed max-w-sm mx-auto border-l-2 border-blaze pl-5 text-left">
              {t('nf_body')}
            </p>
          </motion.div>

          {/* CTAs */}
          <motion.div className="flex flex-col 430:flex-row gap-3 justify-center items-center mb-10" variants={itemVariants}>
            <Link
              href="/"
              className="group inline-flex items-center justify-center gap-2 bg-blaze hover:bg-blazehover text-white px-8 py-4 font-changa text-sm uppercase tracking-widest transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black w-full 430:w-auto"
            >
              <LinkBody
                icon={<Home className="w-4 h-4 shrink-0" aria-hidden="true" />}
                spinnerClass="w-4 h-4 shrink-0"
                label={<span>{t('nf_home_button')}</span>}
              />
              <ArrowRightIcon className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>

            <Link
              href="/concerts"
              className="inline-flex items-center justify-center gap-2 bg-transparent border border-white/20 hover:border-blaze/50 hover:bg-blaze/5 text-white/70 hover:text-white px-8 py-4 font-changa text-sm uppercase tracking-widest transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black w-full 430:w-auto"
            >
              <LinkBody
                icon={<Music className="w-4 h-4 shrink-0" aria-hidden="true" />}
                spinnerClass="w-4 h-4 shrink-0"
                label={<span>{t('nf_concerts_button')}</span>}
              />
            </Link>
          </motion.div>

          {/* Back */}
          <motion.div variants={itemVariants}>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-2 font-changa text-sm uppercase tracking-[0.25em] text-white/50 hover:text-blaze-text transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('nf_back_button')}</span>
            </button>
          </motion.div>

          {/* Credits */}
          <motion.div className="mt-12 pt-6 border-t border-white/10" variants={itemVariants}>
            <p className="font-lato text-sm uppercase tracking-widest text-white/60">
              {t('nf_credits', { year: new Date().getFullYear() })}
            </p>
          </motion.div>
        </motion.div>
      </div>
    </main>
  )
}
