import type { Request, Response } from 'express'
import * as oauth from 'oauth4webapi'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { env } from '../config/env.js'
import { resolveIdentity } from '../services/oauth-identity.service.js'
import { passwordSessionVersion, sessionCookieOptions, signSession } from '../utils/jwt.js'
import { firebaseEnabled } from '../services/firebase-auth.service.js'

const flowSchema = z.object({ provider: z.enum(['google', 'github']), state: z.string().min(32), verifier: z.string().min(43), nonce: z.string().min(32) })
const cookie = { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/api/auth/oauth', maxAge: 5 * 60 * 1000 }
function config(provider: string) {
  if (provider === 'google' && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) return {
    provider: 'google' as const, id: env.GOOGLE_CLIENT_ID, secret: env.GOOGLE_CLIENT_SECRET,
    server: { issuer: 'https://accounts.google.com', authorization_endpoint: 'https://accounts.google.com/o/oauth2/v2/auth', token_endpoint: 'https://oauth2.googleapis.com/token', jwks_uri: 'https://www.googleapis.com/oauth2/v3/certs', userinfo_endpoint: 'https://openidconnect.googleapis.com/v1/userinfo' },
    scope: 'openid email profile',
  }
  if (provider === 'github' && env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET) return {
    provider: 'github' as const, id: env.GITHUB_CLIENT_ID, secret: env.GITHUB_CLIENT_SECRET,
    server: { issuer: 'https://github.com/login/oauth', authorization_response_iss_parameter_supported: true, authorization_endpoint: 'https://github.com/login/oauth/authorize', token_endpoint: 'https://github.com/login/oauth/access_token' },
    scope: 'read:user user:email',
  }
  return null
}
const callbackUrl = (provider: string) => new URL(`/api/auth/oauth/${provider}/callback`, env.OAUTH_CALLBACK_ORIGIN || env.CLIENT_URL).href

export function providers(_req: Request, res: Response) {
  res.set('Cache-Control', 'no-store').json({ google: !!config('google'), github: !!config('github'), emailVerification: !!env.RESEND_API_KEY && !!env.AUTH_EMAIL_FROM, emailCode: !!env.EMAIL_CODE_LOGIN_ENABLED, firebase: firebaseEnabled(), firebaseProjectId: firebaseEnabled() ? env.FIREBASE_PROJECT_ID : null })
}
export async function startOAuth(req: Request, res: Response) {
  const provider = String(req.params.provider)
  const c = config(provider)
  if (!c) return res.status(503).json({ message: 'Provedor de login indisponível.' })
  const state = oauth.generateRandomState(), verifier = oauth.generateRandomCodeVerifier(), nonce = oauth.generateRandomNonce()
  const token = jwt.sign({ provider, state, verifier, nonce }, env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '5m', audience: 'snorkslife-oauth', issuer: 'lifetracker-api' })
  res.cookie(`oauth_${provider}`, token, cookie)
  const url = new URL(c.server.authorization_endpoint)
  url.search = new URLSearchParams({ client_id: c.id, redirect_uri: callbackUrl(provider), response_type: 'code', scope: c.scope, state, code_challenge: await oauth.calculatePKCECodeChallenge(verifier), code_challenge_method: 'S256', ...(provider === 'google' ? { nonce } : {}) }).toString()
  res.set('Cache-Control', 'no-store').redirect(url.href)
}
export async function finishOAuth(req: Request, res: Response) {
  let stage = 'flow'
  const provider = String(req.params.provider), c = config(provider)
  const { maxAge: _maxAge, ...clearOptions } = cookie
  res.clearCookie(`oauth_${provider}`, clearOptions)
  res.set('Cache-Control', 'no-store')
  try {
    if (!c || typeof req.cookies?.[`oauth_${provider}`] !== 'string') throw new Error('INVALID_FLOW')
    const flow = flowSchema.parse(jwt.verify(req.cookies[`oauth_${provider}`], env.JWT_SECRET, { algorithms: ['HS256'], audience: 'snorkslife-oauth', issuer: 'lifetracker-api' }))
    if (flow.provider !== provider) throw new Error('INVALID_FLOW')
    const client = { client_id: c.id }
    const params = oauth.validateAuthResponse(c.server, client, new URL(req.originalUrl, env.CLIENT_URL), flow.state)
    stage = 'token'
    const response = await oauth.authorizationCodeGrantRequest(c.server, client, oauth.ClientSecretPost(c.secret), params, callbackUrl(provider), flow.verifier, { signal: AbortSignal.timeout(15000) })
    const tokens = await oauth.processAuthorizationCodeResponse(c.server, client, response, provider === 'google' ? { expectedNonce: flow.nonce, requireIdToken: true } : {})
    let identity
    stage = 'identity'
    if (c.provider === 'google') {
      await oauth.validateApplicationLevelSignature(c.server, response, { signal: AbortSignal.timeout(15000) })
      const claims = oauth.getValidatedIdTokenClaims(tokens)
      if (!claims) throw new Error('INVALID_IDENTITY')
      const info = await oauth.processUserInfoResponse(c.server, client, claims.sub, await oauth.userInfoRequest(c.server, client, tokens.access_token, { signal: AbortSignal.timeout(15000) }))
      if (info.email_verified !== true || typeof info.email !== 'string') throw new Error('EMAIL_NOT_VERIFIED')
      identity = { provider: c.provider, subject: claims.sub, email: z.email().parse(info.email), name: typeof info.name === 'string' ? info.name : 'Usuário' }
    } else {
      const headers = { Authorization: `Bearer ${tokens.access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'SnorksLife' }
      const [profileResponse, emailResponse] = await Promise.all(['/user', '/user/emails'].map(path => fetch(`https://api.github.com${path}`, { headers, signal: AbortSignal.timeout(15000) })))
      if (!profileResponse.ok || !emailResponse.ok) throw new Error('INVALID_IDENTITY')
      const profile = z.object({ id: z.number().int().positive(), login: z.string(), name: z.string().nullable() }).parse(await profileResponse.json())
      const emails = z.array(z.object({ email: z.email(), verified: z.boolean(), primary: z.boolean() })).parse(await emailResponse.json())
      const email = emails.find(e => e.primary && e.verified)
      if (!email) throw new Error('EMAIL_NOT_VERIFIED')
      identity = { provider: c.provider, subject: String(profile.id), email: email.email, name: profile.name || profile.login }
    }
    stage = 'account'
    const user = await resolveIdentity(identity)
    stage = 'session'
    res.cookie('lifetracker_session', signSession({ sub: user.id, email: user.email, version: passwordSessionVersion(user.passwordHash) }), sessionCookieOptions)
    // No provider tokens are persisted or exposed to the browser.
    return res.redirect(new URL('/login?welcome=1', env.CLIENT_URL).href)
  } catch (error) {
    const code = error instanceof Error && error.message === 'ACCOUNT_EXISTS' ? 'account_exists' : 'failed'
    // Never log error messages/objects: providers may embed codes, tokens or user data.
    const rawCode = typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined
    const safeCode = typeof rawCode === 'string' && /^(?:OAUTH_[A-Z_]+|P\d{4})$/.test(rawCode) ? rawCode : 'UNCLASSIFIED'
    const rawProviderError = typeof error === 'object' && error !== null && 'error' in error ? error.error : undefined
    const providerError = typeof rawProviderError === 'string' && ['incorrect_client_credentials', 'bad_verification_code', 'redirect_uri_mismatch', 'access_denied', 'invalid_client', 'invalid_grant'].includes(rawProviderError) ? rawProviderError : undefined
    const reference = typeof res.locals?.requestId === 'string' ? res.locals.requestId : undefined
    console.warn('[oauth-failure]', { provider: provider === 'github' || provider === 'google' ? provider : 'unknown', stage, code: safeCode, providerError, reference })
    const target = new URL(`/login?oauth_error=${code}`, env.CLIENT_URL)
    if (reference) target.searchParams.set('reference', reference)
    return res.redirect(target.href)
  }
}
