import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  prismaD: PrismaClient | undefined
}

// Prisma 7 connects through the pg driver, which waits forever by default;
// Prisma 6 gave up after 5 seconds, so keep that
const adapter = (connectionString: string | undefined) => new PrismaPg({ connectionString, connectionTimeoutMillis: 5000 })

const createPrismaClient = () =>
  new PrismaClient({
    adapter: adapter(process.env.DATABASE_URL),
    log: ['error']
  })

const createPrismaDirect = () =>
  new PrismaClient({
    adapter: adapter(process.env.DIRECT_URL),
    log: ['error']
  })

export const prisma = globalForPrisma.prisma ?? createPrismaClient()
export const prismaD = globalForPrisma.prismaD ?? createPrismaDirect()

if (process.env.NODE_ENV === 'production') {
  setInterval(async () => {
    const connections = await prismaD.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*) as count 
      FROM pg_stat_activity 
      WHERE datname = current_database()
    `.catch(() => [{ count: BigInt(0) }])

    const count = Number(connections[0]?.count || 0)

    if (count > 25) {
      console.warn(`⚠️ HIGH DB CONNECTIONS: ${count}/901`)
    }
  }, 300000)
}

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
  globalForPrisma.prismaD = prismaD
}

export default prisma
