import { ComponentProps } from 'react'
import RootLayoutShell from '@/lib/layout/RootLayoutShell'
import { getPageContentBySlug } from '@/lib/actions/getLayoutData'
import { getShownMenus } from '@/lib/actions/menus/getSiteMenus'

type Props = Omit<ComponentProps<typeof RootLayoutShell>, 'navContent' | 'menus'>

/** Server wrapper: loads the `navigation` wording and the menus (edited on the site header and footer in Studio) and hands them to the client shell. */
export default async function RootLayoutClient(props: Props) {
  const [navContent, menus] = await Promise.all([getPageContentBySlug('navigation'), getShownMenus()])
  return <RootLayoutShell {...props} navContent={navContent} menus={menus} />
}
