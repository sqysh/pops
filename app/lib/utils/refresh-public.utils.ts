import { revalidatePath } from 'next/cache'

/**
 * Has every public page rebuilt on its next visit. The admin's photos, news,
 * team, venues, sponsors, testimonials, events and packages show on pages
 * built ahead of time (the home page, Media, News) and, through Studio's live
 * blocks, on any page, so a change to them refreshes the whole site, as
 * publishing a page or saving Page Content does.
 */
export function refreshPublicPages() {
  revalidatePath('/', 'layout')
}
