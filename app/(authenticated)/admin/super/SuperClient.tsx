'use client'

import { AlertTriangle, CheckCircle } from 'lucide-react'
import type { getDatabaseHealth } from '@/lib/actions/super/getDatabaseHealth'
import { formatDate, formatDateTime, formatTime } from '@/lib/utils/date.utils'
import { Panel } from '../dashboard/_components/Panel'
import { StatusBadge } from '../_components/StatusBadge'
import { TONES, type Tone } from '../_components/tones'
import { RefreshButton } from './_components/RefreshButton'
import { whoOf, type ActivityEntry } from './activity/_lib/activity'

type DbHealth = Awaited<ReturnType<typeof getDatabaseHealth>>

/** How busy the connection pool is: past 100 is worth watching, past 200 the site may stop answering. */
function connectionLevel(count: number): { tone: Tone; label: string; bar: string } {
  if (count > 200) return { tone: 'red', label: 'Critical — site may crash', bar: 'bg-red-500' }
  if (count > 100) return { tone: 'amber', label: 'Elevated — watch closely', bar: 'bg-amber-500' }
  return { tone: 'emerald', label: 'Healthy', bar: 'bg-emerald-500' }
}

/** The super user's screen: what people did lately, the database's health, and the way to the site's logs. */
export default function SuperClient({ dbHealth, recentActivity }: { dbHealth: DbHealth; recentActivity: ActivityEntry[] }) {
  const level = connectionLevel(dbHealth.activeConnections)
  const percent = Math.min(100, (dbHealth.activeConnections / dbHealth.maxConnections) * 100)

  const stats = [
    {
      label: 'Database size',
      value: dbHealth.dbSize,
      warn: false,
      note: 'Total size of the database on disk.'
    },
    {
      label: 'Cache hit rate',
      value: `${dbHealth.cacheHitRate}%`,
      warn: !dbHealth.cacheHitHealthy,
      note: 'Share of reads served from memory. Healthy at 85% or more; lower means slower queries.'
    },
    {
      label: 'Oldest transaction',
      value: dbHealth.oldestTransaction ?? 'None',
      warn: dbHealth.oldestTransactionWarning,
      note: 'The longest-running active query. Over 30 seconds may mean a stuck transaction.'
    }
  ]

  return (
    <div className="flex flex-col gap-2">
      <Panel title="Recent activity" href="/admin/super/activity" linkLabel="View all activity">
        {recentActivity.length === 0 ? (
          <p className="px-3 py-3 text-neutral-600">Nothing yet. What people do on the site will show here as they do it.</p>
        ) : (
          <ul role="list" className="divide-y divide-neutral-200">
            {recentActivity.map((entry) => {
              const who = whoOf(entry.actor.role)
              return (
                <li key={entry.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                  <StatusBadge tone={who.tone}>{who.label}</StatusBadge>
                  <span className="min-w-0 flex-1 truncate text-neutral-700">
                    <span className="font-medium text-neutral-900">{entry.actor.name}</span> {entry.summary}
                  </span>
                  <span className="text-xs text-neutral-500 tabular-nums">{formatDate(entry.at)} {formatTime(entry.at)}</span>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>

      <Panel
        title="Database health"
        action={<RefreshButton className="text-neutral-600 hover:text-neutral-900" />}
        href="/admin/super/logs"
        linkLabel="View logs"
      >
        {/* Where it runs */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 border-b border-neutral-200 text-neutral-600">
          <span>
            <span className="font-medium text-neutral-900">Neon Postgres</span> · Serverless · Auto-pooled · US East 1
          </span>
          <a
            href="https://console.neon.tech"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          >
            Neon console ↗
          </a>
        </div>

        {/* Connections */}
        <div className="flex flex-col gap-2 px-3 py-3 border-b border-neutral-200">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-neutral-600">Database connections</p>
              <p className="text-2xl font-bold tabular-nums text-neutral-900">
                {dbHealth.activeConnections}{' '}
                <span className="text-base font-normal text-neutral-500">/ {dbHealth.maxConnections}</span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <StatusBadge tone={level.tone}>{level.label}</StatusBadge>
              <span className="text-xs text-neutral-500 tabular-nums">Checked {formatDateTime(new Date())}</span>
            </div>
          </div>
          <div
            className="h-2 bg-neutral-100 overflow-hidden"
            role="meter"
            aria-label="Database connections in use"
            aria-valuenow={dbHealth.activeConnections}
            aria-valuemin={0}
            aria-valuemax={dbHealth.maxConnections}
          >
            <div className={`h-full transition-all duration-500 ${level.bar}`} style={{ width: `${percent}%` }} />
          </div>
          <p className="text-neutral-600 leading-relaxed">
            Open connections to the database. Green under 100, amber 100–200, red over 200. A high count means the pool is
            running out, and the site may stop responding if it reaches the limit.
          </p>
        </div>

        {/* The rest */}
        <dl className="grid grid-cols-1 760:grid-cols-3 divide-y 760:divide-y-0 760:divide-x divide-neutral-200">
          {stats.map(({ label, value, warn, note }) => (
            <div key={label} className="px-3 py-3">
              <dd className={`flex items-center gap-1.5 text-2xl font-bold tabular-nums ${warn ? TONES.amber.heading : 'text-neutral-900'}`}>
                {value}
                {warn ? (
                  <AlertTriangle className={`w-4 h-4 ${TONES.amber.icon}`} aria-label="Needs attention" />
                ) : (
                  label === 'Cache hit rate' && <CheckCircle className={`w-4 h-4 ${TONES.emerald.icon}`} aria-label="Healthy" />
                )}
              </dd>
              <dt className="text-neutral-600 mt-0.5">{label}</dt>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{note}</p>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  )
}
