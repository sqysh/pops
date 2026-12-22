import { revalidatePath } from 'next/cache'

/**
 * Has every public page rebuilt on its next visit. News posts and people,
 * written in Studio, show on pages
 * built ahead of time (the home page, Media, News) and, through Studio's live
 * blocks, on any page, so a change to them refreshes the whole site, as
 * publishing a page or saving Page Content does.
 */
export function refreshPublicPages() {
  revalidatePath('/', 'layout')
}
