'use client'

import { useState } from 'react'
import { Loader2, Mail } from 'lucide-react'
import { sendStudioPresent } from '@/lib/actions/user/sendStudioPresent'

/**
 * For super users only: preview the surprise email, send it to the conductor,
 * and play the present again. The person it's for never sees this bar.
 */
export function SenderBar({ to, preview, onReplay }: { to: string[]; preview: string; onReplay: () => void }) {
  const [showing, setShowing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)

  const send = async () => {
    setSending(true)
    const r = await sendStudioPresent().catch(() => null)
    setSending(false)
    setConfirming(false)
    setResult(
      r?.success
        ? { ok: true, text: `Sent to ${r.sent.join(', ')}. A copy went to Sqysh.` }
        : { ok: false, text: (r && 'error' in r && r.error) || 'The email couldn’t be sent. Try again in a moment.' }
    )
  }

  const BUTTON = 'h-8 rounded px-3 text-xs font-semibold'

  return (
    // at the top of the page, above the present, so it never covers it
    <div className="relative z-50 -mx-4 mb-8 self-stretch scheme-light">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-800 shadow">
        <Mail className="h-4 w-4 text-blaze" aria-hidden="true" />
        <span className="mr-auto">
          Only super users see this bar. The email goes to {to.length ? <strong>{to.join(', ')}</strong> : 'no one yet (there’s no conductor account)'}.
        </span>
        <button type="button" onClick={onReplay} className={`${BUTTON} text-neutral-700 hover:bg-neutral-100`}>
          Play it again
        </button>
        <button type="button" onClick={() => setShowing((v) => !v)} className={`${BUTTON} border border-neutral-300 hover:bg-neutral-50`}>
          {showing ? 'Hide the email' : 'Preview the email'}
        </button>
        {confirming ? (
          <>
            <span className="text-xs font-medium text-red-800">Send it now? It can’t be unsent.</span>
            <button type="button" onClick={() => setConfirming(false)} className={`${BUTTON} text-neutral-700 hover:bg-neutral-100`}>
              Cancel
            </button>
            <button type="button" disabled={sending} onClick={send} className={`${BUTTON} flex items-center gap-1.5 bg-blaze text-white hover:bg-blazehover disabled:opacity-50`}>
              {sending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              Yes, send it
            </button>
          </>
        ) : (
          <button type="button" disabled={!to.length} onClick={() => setConfirming(true)} className={`${BUTTON} bg-blaze text-white hover:bg-blazehover disabled:opacity-40`}>
            Send the present
          </button>
        )}
      </div>
      {result && (
        <p role="status" className={`border-b px-4 py-2 text-sm ${result.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {result.text}
        </p>
      )}
      {showing && (
        <div className="border-b border-neutral-300 bg-neutral-100 p-4">
          <iframe title="The surprise email" srcDoc={preview} sandbox="" className="mx-auto block h-[70vh] w-full max-w-xl border border-neutral-300 bg-black" />
        </div>
      )}
    </div>
  )
}
