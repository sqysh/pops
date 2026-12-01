import { pageCopy } from '@/app/lib/page-content/copy'
import { publicUrlProblem } from '@/app/lib/page-content/url'
import { pageContent } from '@/app/lib/constants/page-content/bubbles-bash'

const LINK =
  'text-gold hover:text-yellow-300 underline-offset-4 hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-sm'

/** Closing line, website and phone, and the copyright footer. */
export function BashContact({ content }: { content: unknown }) {
  const { t } = pageCopy(content, pageContent)

  // contact details: each hides when blank; a link is made only when the text is a usable address or number
  const website = t('bash_contact_website')
  const websiteHref = website && (/^https?:\/\//i.test(website) ? website : `https://${website}`)
  const phone = t('bash_contact_phone')
  const phoneDigits = phone.replace(/\D/g, '')

  return (
    <>
      <p className="mt-20 text-center font-changa text-2xl text-gold">{t('bash_closing')}</p>

      {(website || phone) && (
        <section aria-label={t('bash_sr_contact')} className="mt-16 text-center">
          <p className="flex flex-col sm:flex-row items-center justify-center gap-x-4 gap-y-2 text-lg font-semibold">
            {website &&
              (publicUrlProblem(websiteHref) ? (
                <span className="text-gold">{website}</span>
              ) : (
                <a href={websiteHref} target="_blank" rel="noopener noreferrer" className={LINK}>
                  {website}
                  <span className="sr-only"> {t('bash_sr_new_tab')}</span>
                </a>
              ))}
            {website && phone && (
              <span aria-hidden="true" className="hidden sm:inline text-gold/60">
                |
              </span>
            )}
            {phone &&
              (phoneDigits.length >= 10 ? (
                <a href={`tel:+1${phoneDigits}`} className={LINK}>
                  {phone}
                </a>
              ) : (
                <span className="text-gold">{phone}</span>
              ))}
          </p>
        </section>
      )}

      {/* FOOTER */}
      <footer className="mt-20 text-center text-gray-500 text-sm border-t border-inkblack pt-6">
        {t('bash_footer_copyright', { year: new Date().getFullYear() })}
      </footer>
    </>
  )
}
