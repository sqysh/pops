import type { ImageValue } from '@/lib/studio/fields'

/**
 * A photo faded far into the background behind a block, fixed while the page
 * scrolls, as behind Robyn Bell's biography and the privacy policy. Each
 * renderer picks how faint, to match the page it was built from.
 */
export function Backdrop({ image, opacity }: { image: ImageValue | null; opacity: 'opacity-5' | 'opacity-10' }) {
  if (!image?.src) return null
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full bg-no-repeat bg-center bg-cover ${opacity}`}
      // quoted, so no address can end the url() early
      style={{ backgroundImage: `url(${JSON.stringify(image.src)})`, backgroundAttachment: 'fixed' }}
    />
  )
}
