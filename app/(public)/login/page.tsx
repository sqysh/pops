import { NO_INDEX } from '@/app/lib/config/seo'
import { Suspense } from 'react'
import LoginClient from './LoginClient'
import { getPageContentBySlug } from '@/app/lib/actions/getLayoutData'

export const metadata = NO_INDEX

export default async function LoginPage() {
  const [content, authErrorContent] = await Promise.all([getPageContentBySlug('login'), getPageContentBySlug('auth-error')])

  // the form reads the URL, so it waits on Suspense; hold the page's background
  // meanwhile so nothing flashes before it appears
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-dark" aria-hidden="true" />}>
      <LoginClient content={content} authErrorContent={authErrorContent} />
    </Suspense>
  )
}
