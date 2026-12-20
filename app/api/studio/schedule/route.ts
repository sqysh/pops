import { applyDueSchedules } from '@/lib/studio/schedule'

export const dynamic = 'force-dynamic'

/**
 * Vercel calls this every minute (the "studio-schedule" schedule in
 * vercel.json) to put pages live, and take them offline, at the times set in
 * Studio. It's a public address, so it only works with CRON_SECRET, which
 * Vercel sends as a Bearer token.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 })

  const changed = await applyDueSchedules()
  return Response.json({ changed })
}
