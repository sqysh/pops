import RootLayoutClient from '../RootLayoutClient'
import { getLayoutData } from '@/lib/actions/getLayoutData'
import { getStudioPaths } from '@/lib/actions/page/getStudioDocument'
import { CookieConsent } from '@/lib/layout/CookieConsent'
import { SiteAnalytics } from '@/lib/layout/SiteAnalytics'
import { SkipLink } from '@/lib/layout/SkipLink'

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [layoutData, studioPaths] = await Promise.all([
    getLayoutData().catch(() => ({
      campApplicationsSetting: null,
      concertsPageLive: null,
      footerData: null,
      bubblesBashTitle: null
    })),
    getStudioPaths()
  ])

  return (
    <>
      <SkipLink />
      <CookieConsent />
      <RootLayoutClient
        campApplicationsSetting={layoutData?.campApplicationsSetting?.value}
        concertsPageLive={layoutData?.concertsPageLive?.value}
        footerData={layoutData?.footerData}
        bubblesBashTitle={layoutData?.bubblesBashTitle}
        studioPaths={studioPaths}
      >
        {children}
      </RootLayoutClient>
      <SiteAnalytics />
    </>
  )
}
