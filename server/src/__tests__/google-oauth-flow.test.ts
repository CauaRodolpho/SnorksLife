import { afterEach, describe, expect, it, vi } from 'vitest'
import { generateKeyPairSync } from 'node:crypto'
import jwt from 'jsonwebtoken'
import type { Request, Response } from 'express'
const mocks = vi.hoisted(() => ({ resolve: vi.fn() }))
vi.mock('../config/env.js', () => ({ env: { NODE_ENV: 'test', JWT_SECRET: 'test-secret'.repeat(6), CLIENT_URL: 'https://app.example.com', GOOGLE_CLIENT_ID: 'google-client', GOOGLE_CLIENT_SECRET: 'secret', SESSION_EPOCH: '1' } }))
vi.mock('../services/oauth-identity.service.js', () => ({ resolveIdentity: mocks.resolve }))
import { startOAuth, finishOAuth } from '../controllers/oauth.controller.js'
const keys = generateKeyPairSync('rsa', { modulusLength: 2048 })
function res() {
  const response = { locals: {}, clearCookie: vi.fn(), cookie: vi.fn(), set: vi.fn(), redirect: vi.fn(), status: vi.fn(), json: vi.fn() }
  for (const fn of [response.clearCookie,response.cookie,response.set,response.redirect,response.status,response.json]) fn.mockReturnValue(response)
  return response
}
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetAllMocks() })
describe('Google OAuth with signed ID tokens and simulated upstream', () => {
  it.each(['valid', 'unverified-email', 'wrong-audience', 'wrong-nonce', 'wrong-signature'])('handles %s', async scenario => {
    const start = res()
    await startOAuth({ params: { provider: 'google' } } as unknown as Request, start as unknown as Response)
    const url = new URL(start.redirect.mock.calls[0][0])
    const state = url.searchParams.get('state')!, nonce = url.searchParams.get('nonce')!
    const signer = scenario === 'wrong-signature' ? generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey : keys.privateKey
    const idToken = jwt.sign({ sub: 'google-user', nonce: scenario === 'wrong-nonce' ? 'wrong' : nonce }, signer, { algorithm: 'RS256', keyid: 'test-key', issuer: 'https://accounts.google.com', audience: scenario === 'wrong-audience' ? 'other-client' : 'google-client', expiresIn: 300 })
    vi.stubGlobal('fetch', vi.fn(async input => {
      const target = String(input)
      if (target === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'test-token', token_type: 'Bearer', id_token: idToken })
      if (target === 'https://www.googleapis.com/oauth2/v3/certs') return Response.json({ keys: [{ ...keys.publicKey.export({ format: 'jwk' }), kid: 'test-key', use: 'sig', alg: 'RS256' }] })
      if (target === 'https://openidconnect.googleapis.com/v1/userinfo') return Response.json({ sub: 'google-user', email: 'user@example.com', email_verified: scenario !== 'unverified-email', name: 'Google User' })
      throw new Error('Unexpected endpoint')
    }))
    mocks.resolve.mockResolvedValue({ id: 'user', email: 'user@example.com', passwordHash: 'hash' })
    const finish = res()
    await finishOAuth({ params: { provider: 'google' }, cookies: { oauth_google: start.cookie.mock.calls[0][1] }, originalUrl: `/api/auth/oauth/google/callback?code=test-code&state=${state}` } as unknown as Request, finish as unknown as Response)
    if (scenario === 'valid') {
      expect(mocks.resolve).toHaveBeenCalledWith({ provider: 'google', subject: 'google-user', email: 'user@example.com', name: 'Google User' })
      expect(finish.cookie).toHaveBeenCalledWith('lifetracker_session', expect.any(String), expect.objectContaining({ httpOnly: true }))
      expect(finish.redirect).toHaveBeenCalledWith('https://app.example.com/login?welcome=1')
    } else {
      expect(mocks.resolve).not.toHaveBeenCalled(); expect(finish.cookie).not.toHaveBeenCalled()
      expect(finish.redirect).toHaveBeenCalledWith(expect.stringContaining('oauth_error=failed'))
    }
  })
})
