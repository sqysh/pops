import type { Metadata } from 'next'

/** The one public address of the site. Canonicals, the sitemap and robots.txt all use it. */
export const SITE_URL = 'https://www.thepopsorchestra.org'
/** The orchestra's official name. Use it, in this order, wherever the full name appears. */
export const SITE_NAME = 'The Pops Orchestra of Bradenton and Sarasota'

export const OG_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/the-pops-orchestra.firebasestorage.app/o/images%2Frich-preview.png?alt=media&token=9d743b9c-1d75-4290-a057-35f1b45e9e52'

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString()

interface PageMetadataInput {
  /** Page name only; the site name is added to it ("About" becomes "About | The Pops Orchestra"). */
  title: string
  description: string
  /** Where the page lives, e.g. '/about'. Becomes its canonical address. */
  path: string
  /** Share image for this page, when it has a better one than the site's. */
  image?: string
}

/**
 * Metadata for one public page. A page that sets its own openGraph replaces the
 * site's whole openGraph, so this fills in all of it: sharing a link then shows
 * the page's own title and description, not the home page's.
 */
export function pageMetadata({ title, description, path, image }: PageMetadataInput): Metadata {
  const url = absoluteUrl(path)
  const shareTitle = `${title} | The Pops Orchestra`
  const images = [image ?? OG_IMAGE]

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: shareTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'en_US',
      type: 'website',
      images
    },
    twitter: { card: 'summary_large_image', title: shareTitle, description, images }
  }
}

/** For pages that should never appear in search results (sign in, errors, the admin). */
export const NO_INDEX: Metadata = { robots: { index: false, follow: false } }

/** Shortens text for a description: whole words, no markup, about what a search result shows. */
export function summarize(text: string, max = 160) {
  const plain = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (plain.length <= max) return plain
  return `${plain.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}
