import { NO_INDEX } from '@/lib/config/seo'
import { Suspense } from 'react'
import LoginClient from './LoginClient'

export const metadata = NO_INDEX

// its wording is the code's (lib/constants/page-content/login.ts and auth-error.ts)
export default function LoginPage() {
  // the form reads the URL, so it waits on Suspense; hold the page's background
  // meanwhile so nothing flashes before it appears
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-dark" aria-hidden="true" />}>
      <LoginClient content={null} authErrorContent={null} />
    </Suspense>
  )
}
