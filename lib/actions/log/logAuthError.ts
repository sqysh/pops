'use server'

import z from 'zod'
import prisma from '@/prisma/client'

// Anyone can call this, signed in or not, so keep each entry small and cap how
// many can arrive: a real sign-in problem is a handful an hour, not hundreds.
const WINDOW_MS = 60 * 60 * 1000
const MAX_IN_TOTAL = 50
const PREFIX = 'Auth Error: '

const text = (max: number) => z.string().max(max)

const authErrorSchema = z.object({
  error: text(100),
  title: text(200),
  message: text(1000),
  timestamp: text(50),
  userAgent: text(500),
  url: text(2000),
  // whatever the browser remembered, so only its size is checked
  email: text(320).optional(),
  isKnownError: z.boolean().optional()
})

export async function logAuthError(data: z.input<typeof authErrorSchema>) {
  const parsed = authErrorSchema.safeParse(data)
  if (!parsed.success) return { success: false }

  try {
    const recent = await prisma.log.count({
      where: { message: { startsWith: PREFIX }, createdAt: { gte: new Date(Date.now() - WINDOW_MS) } }
    })
    if (recent >= MAX_IN_TOTAL) return { success: false }

    const { title, message, ...rest } = parsed.data

    await prisma.log.create({
      data: {
        level: 'error',
        message: `${PREFIX}${title}`,
        metadata: { ...rest, description: message }
      }
    })

    return { success: true }
  } catch (error) {
    return { success: false }
  }
}
