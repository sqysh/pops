'use client'

import { ExternalLink } from 'lucide-react'
import { Panel } from './Panel'

/** The Mailchimp subscriber total, with a link to Mailchimp. */
export function MailingListPanel({ mailchimpCount }: { mailchimpCount: number }) {
  return (
    <Panel title="Mailing list">
      <div className="flex flex-wrap items-center justify-between gap-4 px-3 py-3">
        <div>
          <p className="text-2xl font-bold tabular-nums text-neutral-900">{mailchimpCount.toLocaleString()}</p>
          <p className="text-neutral-600 mt-0.5">people subscribed</p>
        </div>

        <a
          href="https://us2.admin.mailchimp.com/audience/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 h-9 px-4 border border-neutral-300 bg-white font-medium text-neutral-800 hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
        >
          Open in Mailchimp
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <p className="px-3 pb-3 text-neutral-500 leading-relaxed">
        Campaigns, segments and subscriber details all live in Mailchimp. This is the current total.
      </p>
    </Panel>
  )
}
