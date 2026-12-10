import 'server-only'
import prisma from '@/prisma/client'

/**
 * How many times one IP address has used a public form recently. Every
 * successful submission is already logged with the request (and its IP), so the
 * log is the record and no extra table is needed. `logMessage` is part of that
 * log's message, e.g. 'new question submitted by'.
 *
 * Without this the only limit is a total across everyone, which a single bot
 * can use up and so lock real people out of the form.
 */
export const recentFromIp = (ip: string | null, logMessage: string, windowMs: number) =>
  ip
    ? prisma.log
        .count({
          where: {
            createdAt: { gte: new Date(Date.now() - windowMs) },
            message: { contains: logMessage },
            metadata: { path: ['request', 'ip'], equals: ip }
          }
        })
        .catch(() => 0)
    : Promise.resolve(0)
