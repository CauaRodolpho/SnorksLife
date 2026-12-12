import { describe, expect, it, vi } from 'vitest'
import jwt from 'jsonwebtoken'
import type { Request, Response } from 'express'
vi.mock('../config/env.js', () => ({ env: { NODE_ENV: 'test', JWT_SECRET: 'test-secret'.repeat(6), CLIENT_URL: 'https://app.example.com', GOOGLE_CLIENT_ID: 'client', GOOGLE_CLIENT_SECRET: 'secret', SESSION_EPOCH: '1' } }))
vi.mock('../services/oauth-identity.service.js', () => ({ resolveIdentity: vi.fn() }))
import { finishOAuth, startOAuth } from '../controllers/oauth.controller.js'
import { resolveIdentity } from '../services/oauth-identity.service.js'
function response() {
  const res = { clearCookie: vi.fn(), cookie: vi.fn(), set: vi.fn(), redirect: vi.fn(), status: vi.fn(), json: vi.fn() }
  for (const fn of Object.values(res)) fn.mockReturnValue(res)
  return res
}
describe('OAuth browser flow', () => {
  it('starts with PKCE S256, nonce and a short-lived HTTP-only state cookie', async () => {
    const res = response()
    await startOAuth({ params: { provider: 'google' } } as unknown as Request, res as unknown as Response)
    const url = new URL(res.redirect.mock.calls[0][0])
    expect(url.origin).toBe('https://accounts.google.com')
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
    expect(url.searchParams.get('nonce')).toBeTruthy()
    expect(res.cookie.mock.calls[0][2]).toMatchObject({ httpOnly: true, sameSite: 'lax', maxAge: 300000 })
  })
  it.each(['missing', 'wrong-state', 'wrong-provider', 'expired'])('rejects %s without resolving an account', async kind => {
    const flow = { provider: kind === 'wrong-provider' ? 'github' : 'google', state: 'a'.repeat(43), verifier: 'b'.repeat(43), nonce: 'c'.repeat(43) }
    const token = jwt.sign(flow, 'test-secret'.repeat(6), { algorithm: 'HS256', audience: 'snorkslife-oauth', issuer: 'lifetracker-api', expiresIn: kind === 'expired' ? -1 : 300 })
    const res = response()
    await finishOAuth({ params: { provider: 'google' }, cookies: kind === 'missing' ? {} : { oauth_google: token }, originalUrl: '/api/auth/oauth/google/callback?code=bad&state=wrong' } as unknown as Request, res as unknown as Response)
    expect(res.redirect).toHaveBeenCalledWith('https://app.example.com/login?oauth_error=failed')
    expect(res.clearCookie).toHaveBeenCalled()
    expect(resolveIdentity).not.toHaveBeenCalled()
    expect(res.cookie).not.toHaveBeenCalled()
  })
})
