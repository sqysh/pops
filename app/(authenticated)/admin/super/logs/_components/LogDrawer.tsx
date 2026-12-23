'use client'

import type { Log } from '@prisma/client'
import { DrawerShell } from '@/app/(authenticated)/admin/_components/DrawerShell'
import { DrawerBody, DrawerCloseFooter, FieldLabel, MetaField, ReadonlyBlock } from '@/app/(authenticated)/admin/_components/drawer'
import { StatusBadge } from '@/app/(authenticated)/admin/_components/StatusBadge'
import { formatDate, formatTime } from '@/lib/utils/date.utils'
import { levelOf } from './LogRow'

/** A log entry in full: its message and whatever details were written with it. */
export function LogDrawer({ log, onClose }: { log: Log | null; onClose: () => void }) {
  const level = log ? levelOf(log.level) : null

  return (
    <DrawerShell open={log !== null} onClose={onClose} label={level ? `Log — ${level.label}` : 'Log'} width="w-[36rem]">
      {log && level && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white text-sm">
          <DrawerBody>
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-neutral-200">
              <MetaField label="Level">
                <StatusBadge tone={level.tone}>{level.label}</StatusBadge>
              </MetaField>

              <MetaField label="Logged" align="right">
                <span className="text-neutral-900 tabular-nums">{formatDate(log.createdAt)}</span>
                <span className="text-neutral-500 tabular-nums">{formatTime(log.createdAt)}</span>
              </MetaField>
            </div>

            <ReadonlyBlock label="Message">{log.message}</ReadonlyBlock>

            {log.metadata !== null && (
              <div className="flex flex-col gap-2">
                <FieldLabel>Details</FieldLabel>
                <pre className="px-3 py-3 border border-neutral-200 bg-neutral-50 text-xs font-mono text-neutral-800 overflow-x-auto whitespace-pre-wrap break-all">
                  {JSON.stringify(log.metadata, null, 2)}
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
