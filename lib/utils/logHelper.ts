import prisma from '@/prisma/client'

export async function createLog(level: string, message: string, metadata?: any) {
  try {
    await prisma.log.create({
      data: {
        level,
        message,
        // stored as a JSON object (not a string) so it can be searched, e.g. by request.ip;
        // the round trip turns dates into strings and drops undefined, as before
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined
      }
    })
  } catch (error) {
    // DB unreachable — log silently dropped
  }
}

export const getErrorMessage = (error: any) => {
  if (
    error &&
    typeof error === 'object' &&
    'data' in error &&
    error.data &&
    typeof (error as any).data === 'object' &&
    'message' in (error as any).data
  ) {
    return (error as any).data.message
  }

  return undefined
}
