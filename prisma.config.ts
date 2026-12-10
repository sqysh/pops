import { defineConfig } from 'prisma/config'

// Prisma 7 no longer reads .env on its own. Load it the way Prisma 6 did, with
// Node's built-in loader; on Vercel the variables are already set and there is no file.
try {
  process.loadEnvFile()
} catch {}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // the CLI (migrations) uses the direct connection, as directUrl did; the app uses the pooled one
  datasource: { url: process.env.DIRECT_URL }
})
