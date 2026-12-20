import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { LinkBody } from '@/components/common/LinkBody'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/bubbles-bash'

/** Wording in place of Bubbles Bash's, from Studio's Call to action (its color band). */
export interface PromoText {
  id: string
  eyebrow: string
  title: string
  date: string
  description: string
  button: { label: string; href: string }
}

/** The gold band on the home page that points to Bubbles Bash. */
export function BubblesBashPromo({ content, text }: { content?: unknown; text?: PromoText }) {
  const { t } = pageCopy(content, pageContent)
  const title = text?.title ?? t('bash_title')
  const headingId = text?.id ?? 'bubbles-bash-promo-heading'
  const button = text?.button ?? { label: t('bash_promo_button'), href: '/bubbles-bash' }

  return (
    <section
      aria-labelledby={headingId}
      className="relative bg-[#040608] border-y border-gold/30 overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.12),transparent_70%)]"
        aria-hidden="true"
      />
      <div className="relative max-w-[320px] 430:max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 1590:max-w-300 mx-auto px-4 990:px-0 py-14 760:py-20 flex flex-col items-center text-center gap-5">
        {(text?.eyebrow ?? t('bash_promo_eyebrow')) && (
          <p className="font-changa text-xs uppercase tracking-[0.3em] text-gold">{text?.eyebrow ?? t('bash_promo_eyebrow')}</p>
        )}
        <h2
          id={headingId}
          className="font-changa text-3xl 430:text-4xl 990:text-5xl leading-none bg-[linear-gradient(135deg,#d4af37_0%,#f4d03f_50%,#d4af37_100%)] bg-clip-text text-transparent"
        >
          {title}
        </h2>
        {(text?.date ?? t('bash_date')) && (
          <p className="font-changa text-sm 430:text-base uppercase tracking-[0.2em] text-white">{text?.date ?? t('bash_date')}</p>
        )}
        {(text?.description ?? t('bash_promo_description')) && (
          <p className="font-lato text-white/80 text-sm 430:text-base max-w-xl leading-relaxed">{text?.description ?? t('bash_promo_description')}</p>
        )}
        <Link
          href={button.href}
          className="inline-flex items-center gap-2 px-6 py-3 border border-gold bg-gold hover:bg-gold-light text-black font-changa text-sm uppercase tracking-widest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          <LinkBody
            iconAfter
            icon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            spinnerClass="w-4 h-4"
            label={
              <>
                {button.label}
                <span className="sr-only"> {title}</span>
              </>
            }
          />
        </Link>
      </div>
    </section>
  )
}
