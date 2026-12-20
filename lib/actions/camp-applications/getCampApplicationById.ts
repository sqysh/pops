'use server'

import prisma from '@/prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { requireStaff } from '@/lib/auth/guards'

export async function getCampApplicationById(id: string) {
  const gate = await requireStaff()
  if (gate.ok === false) return null

  try {
    return await prisma.campApplication.findFirst({
      where: {
        id
      },
      include: { Student: true, Address: true, Parent: true }
    })
  } catch (error) {
    createLog('error', '[getCampApplicationById]', error)
    return null
  }
}
