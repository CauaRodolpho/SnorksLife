import 'dotenv/config'
import { z } from 'zod'

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(3333),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(48, 'JWT_SECRET deve ter pelo menos 48 caracteres'),
  SESSION_EPOCH: z.string().min(1).default('1'),
  EMAIL_VERIFICATION_REQUIRED: z.enum(['true', 'false']).default('false').transform(value => value === 'true'),
  EMAIL_CODE_LOGIN_ENABLED: z.enum(['true', 'false']).default('false').transform(value => value === 'true'),
  RESEND_API_KEY: z.string().optional(),
  AUTH_EMAIL_FROM: z.string().optional(),
  FIREBASE_PROJECT_ID: z.string().trim().min(1).optional(),
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().optional(),
  OAUTH_CALLBACK_ORIGIN: z.string().url().optional(),
  GOOGLE_CLIENT_ID: z.string().trim().optional(),
  GOOGLE_CLIENT_SECRET: z.string().trim().optional(),
  GITHUB_CLIENT_ID: z.string().trim().optional(),
  GITHUB_CLIENT_SECRET: z.string().trim().optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  TRUST_PROXY: z.coerce.number().int().min(0).max(2).default(0),
  VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),
  VAPID_SUBJECT: z.string().default('mailto:admin@example.com'),
  PUSH_SYNC_INTERVAL_MS: z.coerce.number().int().min(60_000).default(300_000),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MAX_REQUESTS_PER_MINUTE: z.coerce.number().int().min(0).max(60).default(5),
  GEMINI_MAX_REQUESTS_PER_DAY: z.coerce.number().int().min(0).max(10000).default(100),
  GEMINI_MODEL: z.string().default('gemini-3.1-flash-lite'),
})

const parsed = schema.parse(process.env)
if ((parsed.EMAIL_VERIFICATION_REQUIRED || parsed.EMAIL_CODE_LOGIN_ENABLED) && (!parsed.RESEND_API_KEY || !parsed.AUTH_EMAIL_FROM)) {
  throw new Error('Verificação de e-mail exige RESEND_API_KEY e AUTH_EMAIL_FROM configurados na API.')
}
for (const provider of ['GOOGLE', 'GITHUB'] as const) {
  if (!!parsed[`${provider}_CLIENT_ID`] !== !!parsed[`${provider}_CLIENT_SECRET`]) {
    throw new Error(`${provider}: configure CLIENT_ID e CLIENT_SECRET juntos.`)
  }
}
if ((parsed.VAPID_PUBLIC_KEY && !parsed.VAPID_PRIVATE_KEY) || (!parsed.VAPID_PUBLIC_KEY && parsed.VAPID_PRIVATE_KEY)) {
  throw new Error('VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY devem ser configuradas juntas.')
}
if (parsed.NODE_ENV === 'production') {
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST) throw new Error('Firebase Auth Emulator não pode ser usado em produção.')
  if (parsed.JWT_SECRET.includes('troque-por')) {
    throw new Error('JWT_SECRET padrão não pode ser usado em produção.')
  }
  const clientUrl = new URL(parsed.CLIENT_URL)
  if (clientUrl.protocol !== 'https:') {
    throw new Error('CLIENT_URL deve usar HTTPS em produção.')
  }
  if (parsed.OAUTH_CALLBACK_ORIGIN && new URL(parsed.OAUTH_CALLBACK_ORIGIN).protocol !== 'https:') {
    throw new Error('OAUTH_CALLBACK_ORIGIN deve usar HTTPS em produção.')
  }
  if (parsed.VAPID_SUBJECT.startsWith('mailto:admin@example.com')) {
    console.warn('[security] VAPID_SUBJECT ainda usa o e-mail de exemplo.')
  }
}

export const env = parsed

