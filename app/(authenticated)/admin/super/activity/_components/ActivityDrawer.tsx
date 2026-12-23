'use client'

import { DrawerShell } from '@/app/(authenticated)/admin/_components/DrawerShell'
import {
  DetailField,
  DrawerBody,
  DrawerCloseFooter,
  DrawerSection,
  FieldLabel,
  MetaField,
  ReadonlyBlock
} from '@/app/(authenticated)/admin/_components/drawer'
import { StatusBadge } from '@/app/(authenticated)/admin/_components/StatusBadge'
import { formatDate, formatTime } from '@/lib/utils/date.utils'
import { whoOf, type ActivityEntry } from '../_lib/activity'

/** One activity in full: who did it, from what device, and everything the action recorded. */
export function ActivityDrawer({ entry, onClose }: { entry: ActivityEntry | null; onClose: () => void }) {
  const who = entry ? whoOf(entry.actor.role) : null
  const device = entry?.request && [entry.request.device, entry.request.browser, entry.request.os].filter(Boolean).join(' · ')

  return (
    <DrawerShell open={entry !== null} onClose={onClose} label="Activity" width="w-[36rem]">
      {entry && who && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white text-sm">
          <DrawerBody>
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-neutral-200">
              <MetaField label="Who">
                <span className="font-semibold text-neutral-900 truncate">{entry.actor.name}</span>
                {entry.actor.email && (
                  <a
                    href={`mailto:${entry.actor.email}`}
                    className="text-blaze-text hover:underline truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
                  >
                    {entry.actor.email}
                  </a>
                )}
                <StatusBadge tone={who.tone}>{who.label}</StatusBadge>
              </MetaField>

              <MetaField label="When" align="right">
                <span className="text-neutral-900 tabular-nums">{formatDate(entry.at)}</span>
                <span className="text-neutral-500 tabular-nums">{formatTime(entry.at)}</span>
              </MetaField>
            </div>

            <ReadonlyBlock label="What they did" meta={<code className="text-xs">{entry.action}</code>}>
              {entry.summary}
            </ReadonlyBlock>

            {entry.request && (
              <DrawerSection label="From">
                <DetailField label="Device">{device || 'Unknown'}</DetailField>
                <DetailField label="IP address">{entry.request.ip ?? 'Unknown'}</DetailField>
              </DrawerSection>
            )}

            {Object.keys(entry.details).length > 0 && (
              <div className="flex flex-col gap-2">
                <FieldLabel>Details</FieldLabel>
                <pre className="px-3 py-3 border border-neutral-200 bg-neutral-50 text-xs font-mono text-neutral-800 overflow-x-auto whitespace-pre-wrap break-all">
                  {JSON.stringify(entry.details, null, 2)}
                </pre>
              </div>
            )}
          </DrawerBody>

          <DrawerCloseFooter onClose={onClose} />
        </div>
      )}
    </DrawerShell>
  )
}
