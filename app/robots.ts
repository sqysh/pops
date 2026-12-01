import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/app/lib/config/seo'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/login', '/auth/'] },
    sitemap: `${SITE_URL}/sitemap.xml`
  }
}
