/** A slow CueBox must never hold a page hostage: give up and let the caller show a fallback. */
const TIMEOUT_MS = 8000

/**
 * Returns null on any failure (network, timeout, bad status, bad body).
 * Pass `cacheSeconds` for public pages so visitors share one CueBox response;
 * without it every call goes to CueBox, which is what the admin wants.
 */
export async function cueboxFetch<T>(path: string, options?: { cacheSeconds?: number }): Promise<T | null> {
  const res = await fetch(`${process.env.CUEBOX_BASE_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${process.env.CUEBOX_API_KEY}`,
      'Content-Type': 'application/json'
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...(options?.cacheSeconds ? { next: { revalidate: options.cacheSeconds } } : { cache: 'no-store' as const })
  }).catch(() => null)

  if (!res || !res.ok) {
    return null
  }

  const json = await res.json().catch(() => null)
  return json ?? null
}
