import RootLayoutClient from '../RootLayoutClient'
import { getLayoutData } from '../lib/actions/getLayoutData'
import { CookieConsent } from '../lib/layout/CookieConsent'
import { SiteAnalytics } from '../lib/layout/SiteAnalytics'
import { SkipLink } from '../lib/layout/SkipLink'

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const layoutData = await getLayoutData().catch(() => ({
    campApplicationsSetting: null,
    concertsPageLive: null,
    footerData: null,
    bubblesBashTitle: null
  }))

  return (
    <>
      <SkipLink />
      <CookieConsent />
      <RootLayoutClient
        campApplicationsSetting={layoutData?.campApplicationsSetting?.value}
        concertsPageLive={layoutData?.concertsPageLive?.value}
        footerData={layoutData?.footerData}
        bubblesBashTitle={layoutData?.bubblesBashTitle}
      >
        {children}
      </RootLayoutClient>
      <SiteAnalytics />
    </>
  )
}
