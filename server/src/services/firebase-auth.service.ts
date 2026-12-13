import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { z } from 'zod'
import { env } from '../config/env.js'

export const firebaseEnabled = () => !!env.FIREBASE_PROJECT_ID && !!env.FIREBASE_SERVICE_ACCOUNT_JSON
const credentialSchema = z.object({ project_id: z.string(), client_email: z.string().email(), private_key: z.string().min(1) })

export async function verifyFirebaseIdentity(token: string) {
  if (!firebaseEnabled()) throw new Error('FIREBASE_UNAVAILABLE')
  const credentials = credentialSchema.parse(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON!))
  if (credentials.project_id !== env.FIREBASE_PROJECT_ID) throw new Error('FIREBASE_PROJECT_MISMATCH')
  const appName = `snorkslife-${env.FIREBASE_PROJECT_ID}`
  const app = getApps().find(app => app.name === appName) ?? initializeApp({ projectId: env.FIREBASE_PROJECT_ID, credential: cert({ projectId: credentials.project_id, clientEmail: credentials.client_email, privateKey: credentials.private_key }) }, appName)
  // Includes signature/audience/issuer/expiry and server-side revocation/disabled-user checks.
  const decoded = await getAuth(app).verifyIdToken(token, true)
  if (decoded.email_verified !== true || !decoded.email) throw new Error('EMAIL_NOT_VERIFIED')
  if (!['password', 'google.com'].includes(decoded.firebase.sign_in_provider)) throw new Error('UNSUPPORTED_PROVIDER')
  if (!Number.isFinite(decoded.auth_time) || decoded.auth_time < Date.now() / 1000 - 600 || decoded.auth_time > Date.now() / 1000 + 30) throw new Error('RECENT_LOGIN_REQUIRED')
  const email = z.string().email().max(254).parse(decoded.email).trim().toLowerCase()
  return { provider: `firebase:${env.FIREBASE_PROJECT_ID}` as const, subject: decoded.uid, email, name: typeof decoded.name === 'string' && decoded.name.trim() ? decoded.name.trim().slice(0,80) : 'Usuário' }
}
