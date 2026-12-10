import { NO_INDEX } from '@/app/lib/config/seo'
import { Suspense } from 'react'
import AuthErrorClient from './AuthErrorClient'
import { getPageContentBySlug } from '@/app/lib/actions/getLayoutData'

export const metadata = NO_INDEX

export default async function AuthErrorPage() {
  const content = await getPageContentBySlug('auth-error')

  // the page reads the URL, so it waits on Suspense; hold the page's background
  // meanwhile so nothing flashes before it appears
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-dark" aria-hidden="true" />}>
      <AuthErrorClient content={content} />
    </Suspense>
  )
}
