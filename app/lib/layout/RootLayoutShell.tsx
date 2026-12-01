'use client'

import { usePathname } from 'next/navigation'
import { MotionConfig } from 'framer-motion'
import useScrollToTop from '@/app/lib/hooks/useScrollToTop'
import { toggleHeaderFooter } from '@/app/utils/string.functions'
import Footer from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import NavigationDrawer from '@/components/layout/NavigationDrawer'
import { SiteSetting } from '@prisma/client'
import { FooterDataParsed } from '@/app/types/footer.types'
import { PageField } from '@/app/types/page.types'
import { AdminBar } from '@/components/layout/AdminBar'
import { MotionPreference } from '@/components/layout/MotionPreference'
import { useMotionPaused } from '@/app/lib/hooks/useMotionPaused'

export default function RootLayoutShell({
  children,
  campApplicationsSetting,
  concertsPageLive,
  footerData,
  bubblesBashTitle,
  navContent
}: {
  children: React.ReactNode
  campApplicationsSetting?: SiteSetting['value']
  concertsPageLive?: SiteSetting['value']
  footerData: FooterDataParsed | null
  bubblesBashTitle?: string | null
  navContent: PageField[]
}) {
  useScrollToTop()
  const pathname = usePathname()
  const { paused } = useMotionPaused()

  const showChrome = toggleHeaderFooter(pathname)

  const navSettings = { campApplicationsSetting, concertsPageLive, bubblesBashTitle, navContent }

  return (
    // "always" while paused stops scripted movement (the sponsor scroller); otherwise follow the device's setting
    <MotionConfig reducedMotion={paused ? 'always' : 'user'}>
      <MotionPreference />
      <div className="main-content">
        <NavigationDrawer {...navSettings} />
        <AdminBar />

        {showChrome && <Header {...navSettings} />}
        {children}
        {showChrome && <Footer data={footerData} bubblesBashTitle={bubblesBashTitle} />}
      </div>
    </MotionConfig>
  )
}
