import 'dotenv/config'
import { defineConfig } from 'prisma/config'

// Prisma CLI needs a session-stable connection. Runtime queries keep DATABASE_URL.
let migrationUrl = process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
if (migrationUrl) {
  const url = new URL(migrationUrl)
  if (url.hostname.endsWith('.neon.tech') && url.hostname.split('.')[0].endsWith('-pooler')) {
    url.hostname = url.hostname.replace('-pooler.', '.')
    migrationUrl = url.toString()
  }
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  ...(migrationUrl ? { datasource: { url: migrationUrl } } : {}),
})
