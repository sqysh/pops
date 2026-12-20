'use client'

import { FacebookIcon, InstagramIcon, YouTubeIcon } from '@/public/data/home.data'
import { FooterDataParsed } from '@/types/footer.types'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/footer'
import { FooterBrand } from './footer/FooterBrand'
import { FooterCredits } from './footer/FooterCredits'
import { FooterLinks } from './footer/FooterLinks'
import type { ShownFooterColumn } from '@/lib/studio/menus'

const Footer = ({ data, columns }: { data: FooterDataParsed | null; columns: ShownFooterColumn[] }) => {
  const { t } = pageCopy(data?.content, pageContent)

  const socialLinks = [
    { icon: FacebookIcon, url: t('footer_social_facebook'), platform: 'Facebook' },
    { icon: InstagramIcon, url: t('footer_social_instagram'), platform: 'Instagram' },
    { icon: YouTubeIcon, url: t('footer_social_youtube'), platform: 'YouTube' }
  ].filter((l) => l.url)

  return (
    <footer className="bg-black border-t border-white/10 overflow-hidden">
      <FooterBrand t={t} socialLinks={socialLinks} />
      <FooterLinks t={t} columns={columns} />
      <FooterCredits t={t} />
    </footer>
  )
}

export default Footer
