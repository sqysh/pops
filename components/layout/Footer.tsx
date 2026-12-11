'use client'

import { FacebookIcon, InstagramIcon, YouTubeIcon } from '@/public/data/home.data'
import { FooterDataParsed } from '@/app/types/footer.types'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/footer'
import { FooterBrand } from './footer/FooterBrand'
import { FooterCredits } from './footer/FooterCredits'
import { FooterLinks } from './footer/FooterLinks'

const Footer = ({ data, bubblesBashTitle }: { data: FooterDataParsed | null; bubblesBashTitle?: string | null }) => {
  const { t } = pageCopy(data?.content, pageContent)

  const socialLinks = [
    { icon: FacebookIcon, url: t('footer_social_facebook'), platform: 'Facebook' },
    { icon: InstagramIcon, url: t('footer_social_instagram'), platform: 'Instagram' },
    { icon: YouTubeIcon, url: t('footer_social_youtube'), platform: 'YouTube' }
  ].filter((l) => l.url)

  const footerLinks = [1, 2, 3, 4]
    .map((n) => ({ text: t(`footer_link_${n}_text`), href: t(`footer_link_${n}_url`) }))
    .filter((l) => l.text)

  const footerLinksSeason = [1, 2, 3, 4]
    .map((n) => ({ text: t(`footer_season_link_${n}_text`), href: t(`footer_season_link_${n}_url`) }))
    .filter((l) => l.text)

  const footerLinksGetInvolved = [1, 2, 3, 4]
    .map((n) => ({ text: t(`footer_involved_link_${n}_text`), href: t(`footer_involved_link_${n}_url`) }))
    .filter((l) => l.text)

  return (
    <footer className="bg-black border-t border-white/10 overflow-hidden">
      <FooterBrand t={t} socialLinks={socialLinks} />
      <FooterLinks
        t={t}
        footerLinks={footerLinks}
        footerLinksSeason={footerLinksSeason}
        footerLinksGetInvolved={footerLinksGetInvolved}
        bubblesBashTitle={bubblesBashTitle}
      />
      <FooterCredits t={t} />
    </footer>
  )
}

export default Footer
