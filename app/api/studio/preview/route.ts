import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import prisma from '@/prisma/client'
import { requireStudio } from '@/lib/auth/guards'

export const dynamic = 'force-dynamic'

/** A path on this site: one leading slash, never "//host" or a full address. */
const isLocalPath = (path: string | null | undefined): path is string => !!path && /^\/(?!\/)[^\s\\]*$/.test(path)

/**
 * Turns Studio previews on or off, then opens the page at its real address.
 *
 *   /api/studio/preview?slug=donate          show the donate page's draft
 *   /api/studio/preview?slug=donate&exit     back to what visitors see
 *
 * Draft Mode is a cookie, so while it is on, every Studio page shows its draft
 * to this browser only. Admins only, except on a local development server so
 * drafts can be compared side by side on the developer's machine.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const slug = url.searchParams.get('slug') ?? ''
  const draft = await draftMode()

  const page = /^[\w-]{1,60}$/.test(slug)
    ? await prisma.page.findUnique({ where: { slug }, select: { path: true, draft: true } }).catch(() => null)
    : null
  const destination = isLocalPath(page?.path) ? page.path : '/'

  // turning previews off is always allowed, so an admin whose sign-in expired is never stuck on drafts
  if (url.searchParams.has('exit')) {
    draft.disable()
    redirect(destination)
  }

  if (process.env.NODE_ENV !== 'development') {
    const gate = await requireStudio()
    if (gate.ok === false) return new Response(gate.error, { status: 403 })
  }
  if (!page) return new Response(`There is no page called “${slug.slice(0, 60)}”. Check the address for a typo.`, { status: 404 })
  if (!page.draft) return new Response('That page has no Studio draft yet.', { status: 404 })

  draft.enable()
  redirect(destination)
}
