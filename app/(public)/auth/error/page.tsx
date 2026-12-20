import { NO_INDEX } from '@/lib/config/seo'
import { Suspense } from 'react'
import AuthErrorClient from './AuthErrorClient'

export const metadata = NO_INDEX

// its wording is the code's (lib/constants/page-content/auth-error.ts)
export default function AuthErrorPage() {
  // the page reads the URL, so it waits on Suspense; hold the page's background
  // meanwhile so nothing flashes before it appears
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-dark" aria-hidden="true" />}>
      <AuthErrorClient content={null} />
    </Suspense>
  )
}
