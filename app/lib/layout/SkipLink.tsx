import { getPageContentBySlug } from '@/app/lib/actions/getLayoutData'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/navigation'

/**
 * The first thing a keyboard user reaches on every page: it jumps past the menu to
 * the page content. Hidden until it has focus. It has to come before every other
 * link on the page, the cookie notice included, to count as a skip link.
 */
export async function SkipLink() {
  const { t } = pageCopy(await getPageContentBySlug('navigation'), pageContent)

  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-200 focus:bg-white focus:px-5 focus:py-3 focus:font-changa focus:text-sm focus:uppercase focus:tracking-widest focus:text-black focus:outline-none focus:ring-2 focus:ring-blaze"
    >
      {t('nav_skip_link')}
    </a>
  )
}
