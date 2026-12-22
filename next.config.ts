import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'd21y75miwcfqoq.cloudfront.net'
      },
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com'
      },
      {
        protocol: 'https',
        hostname: 'fq5idzmokjjcxgrn.public.blob.vercel-storage.com'
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com'
      },
      {
        protocol: 'https',
        hostname: 'assets.getcuebox.com'
      }
    ],
    formats: ['image/avif', 'image/webp'],
    qualities: [50, 60, 75]
  },
  // media in /public keeps its file name when it is replaced, so a week (not a year) is the safe length
  async headers() {
    const week = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }]
    // no other site may frame these pages (so the admin cannot be clickjacked)
    const security = [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
    ]
    return [
      { source: '/:path*', headers: security },
      // the Studio editor draws the page it edits in a frame; only this site may frame it (later rules win)
      {
        source: '/admin/studio/:slug/canvas',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" }
        ]
      },
      ...['/videos', '/images', '/mp3'].map((folder) => ({ source: `${folder}/:path*`, headers: week }))
    ]
  },
  async redirects() {
    return [
      { source: '/connect-with-us', destination: '/subscribe', permanent: true },
      // Settings held the switches Studio's Publish and Take offline replaced
      { source: '/admin/settings', destination: '/admin/dashboard', permanent: false },
      // Page Content's, Site text's and Menus' wording and links are edited where they show, in Studio's page editor
      { source: '/admin/page-content-editor', destination: '/admin/studio', permanent: false },
      { source: '/admin/studio/site-text', destination: '/admin/studio', permanent: false },
      { source: '/admin/studio/menus', destination: '/admin/studio', permanent: false },
      // events are pages made in Studio, and testimonials are typed into the Testimonials block
      { source: '/admin/events', destination: '/admin/studio', permanent: false },
      { source: '/admin/testimonials', destination: '/admin/studio', permanent: false },
      // venues are typed into the Venues block on the Venues page
      { source: '/admin/venues', destination: '/admin/studio/venues', permanent: false },
      // sponsors are typed into the Sponsor logos block on the home page, and the photos into the Media page's photo grid
      { source: '/admin/sponsors', destination: '/admin/studio/home', permanent: false },
      { source: '/admin/gallery', destination: '/admin/studio/media', permanent: false },
      // news is written in Studio's Posts
      { source: '/admin/news', destination: '/admin/studio/posts', permanent: false },
      { source: '/admin/news/:path*', destination: '/admin/studio/posts', permanent: false },
      // the board, musicians and staff are edited in Studio's People
      { source: '/admin/team', destination: '/admin/studio/people', permanent: false },
      { source: '/admin/team/:path*', destination: '/admin/studio/people', permanent: false },
      // the ticket packages are typed into the Packages block on the Sundays@Neel page
      { source: '/admin/subscriptions', destination: '/admin/studio/sundays-at-neel', permanent: false },
      { source: '/admin/subscriptions/:path*', destination: '/admin/studio/sundays-at-neel', permanent: false },
      // the footer used to link here, but there has never been a /support page; giving is on /donate
      { source: '/support', destination: '/donate', permanent: true },
      // the subscriptions page is retired for now; ticket options are explained at the top of /concerts.
      // Temporary, so browsers do not remember it if the page comes back next season
      { source: '/subscriptions', destination: '/concerts', permanent: false },
      // the page moved when it came back for 2027; old links and shares still land on it
      { source: '/bubble-bash', destination: '/bubbles-bash', permanent: true },
      // the admin used to live under /v2, and links to it are in emails already sent
      { source: '/v2/:path*', destination: '/admin/:path*', permanent: true }
    ]
  }
}

export default nextConfig
