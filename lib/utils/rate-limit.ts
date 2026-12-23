import 'server-only'
import prisma from '@/prisma/client'

/**
 * How many times one IP address has used a public form recently. Every
 * successful submission is already logged as activity with the request (and its
 * IP), so the log is the record and no extra table is needed. `action` is that
 * activity's key, e.g. 'question.ask' (see logActivity).
 *
 * Without this the only limit is a total across everyone, which a single bot
 * can use up and so lock real people out of the form.
 */
export const recentFromIp = (ip: string | null, action: string, windowMs: number) =>
  ip
    ? prisma.log
        .count({
          where: {
            createdAt: { gte: new Date(Date.now() - windowMs) },
            AND: [{ metadata: { path: ['action'], equals: action } }, { metadata: { path: ['request', 'ip'], equals: ip } }]
          }
        })
        .catch(() => 0)
    : Promise.resolve(0)
