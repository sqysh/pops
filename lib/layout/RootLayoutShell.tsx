'use client'

import { usePathname } from 'next/navigation'
import { MotionConfig } from 'framer-motion'
import useScrollToTop from '@/lib/hooks/useScrollToTop'
import { toggleHeaderFooter } from '@/lib/utils/string.functions'
import Footer from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import NavigationDrawer from '@/components/layout/NavigationDrawer'
import { SiteSetting } from '@prisma/client'
import { FooterDataParsed } from '@/types/footer.types'
import { PageField } from '@/types/page.types'
import { MotionPreference } from '@/components/layout/MotionPreference'
import { useMotionPaused } from '@/lib/hooks/useMotionPaused'

export default function RootLayoutShell({
  children,
  campApplicationsSetting,
  concertsPageLive,
  footerData,
  bubblesBashTitle,
  navContent,
  studioPaths
}: {
  children: React.ReactNode
  campApplicationsSetting?: SiteSetting['value']
  concertsPageLive?: SiteSetting['value']
  footerData: FooterDataParsed | null
  bubblesBashTitle?: string | null
  navContent: PageField[]
  /** Pages Studio is drawing; they always get the site's header and footer. */
  studioPaths?: string[]
}) {
  useScrollToTop()
  const pathname = usePathname()
  const { paused } = useMotionPaused()

  const showChrome = toggleHeaderFooter(pathname) || !!studioPaths?.includes(pathname)

  const navSettings = { campApplicationsSetting, concertsPageLive, bubblesBashTitle, navContent }

  return (
    // "always" while paused stops scripted movement (the sponsor scroller); otherwise follow the device's setting
    <MotionConfig reducedMotion={paused ? 'always' : 'user'}>
      <MotionPreference />
      <div className="main-content">
        <NavigationDrawer {...navSettings} />

        {showChrome && <Header {...navSettings} />}
        {children}
        {showChrome && <Footer data={footerData} bubblesBashTitle={bubblesBashTitle} />}
      </div>
    </MotionConfig>
  )
}
