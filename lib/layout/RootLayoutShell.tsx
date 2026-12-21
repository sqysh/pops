'use client'

import { MotionConfig } from 'framer-motion'
import useScrollToTop from '@/lib/hooks/useScrollToTop'
import { toggleHeaderFooter } from '@/lib/utils/string.functions'
import Footer from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import NavigationDrawer from '@/components/layout/NavigationDrawer'
import { SqyshFeedback } from '@/components/layout/SqyshFeedback'
import type { MenuBreakpoint, ShownFooterColumn, ShownHeaderItem } from '@/lib/studio/menus'
import { FooterDataParsed } from '@/types/footer.types'
import { PageField } from '@/types/page.types'
import { MotionPreference } from '@/components/layout/MotionPreference'
import { useMotionPaused } from '@/lib/hooks/useMotionPaused'
import useSitePath from '@/lib/hooks/useSitePath'

export default function RootLayoutShell({
  children,
  footerData,
  navContent,
  menus,
  studioPaths,
  editing
}: {
  children: React.ReactNode
  footerData: FooterDataParsed | null
  navContent: PageField[]
  /** The header and footer menus as visitors see them now, and the width the full header menu fits from. */
  menus: { header: ShownHeaderItem[]; footer: ShownFooterColumn[]; breakpoint: MenuBreakpoint }
  /** Pages Studio is drawing; they always get the site's header and footer. */
  studioPaths?: string[]
  /** In Studio's editor, where the header and footer are marked so they can be selected. */
  editing?: boolean
}) {
  useScrollToTop()
  const pathname = useSitePath()
  const { paused } = useMotionPaused()

  const showChrome = toggleHeaderFooter(pathname) || !!studioPaths?.includes(pathname)
  const site = (part: 'header' | 'footer', drawn: React.ReactNode) => (editing ? <div data-studio-site={part}>{drawn}</div> : drawn)


  return (
    // "always" while paused stops scripted movement (the sponsor scroller); otherwise follow the device's setting
    <MotionConfig reducedMotion={paused ? 'always' : 'user'}>
      <MotionPreference />
      <div className="main-content">
        <NavigationDrawer menu={menus.header} navContent={navContent} />

        {showChrome && site('header', <Header menu={menus.header} breakpoint={menus.breakpoint} navContent={navContent} />)}
        {children}
        {showChrome && site('footer', <Footer data={footerData} columns={menus.footer} />)}
        {/* Sqysh in the corner of the public pages; not in Studio's editor, which has its own */}
        {showChrome && !editing && <SqyshFeedback />}
      </div>
    </MotionConfig>
  )
}
