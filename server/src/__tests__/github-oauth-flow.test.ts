import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Request, Response } from 'express'
const mocks = vi.hoisted(() => ({ resolve: vi.fn() }))
vi.mock('../config/env.js', () => ({ env: { NODE_ENV: 'test', JWT_SECRET: 'test-secret'.repeat(6), CLIENT_URL: 'https://app.example.com', GITHUB_CLIENT_ID: 'client', GITHUB_CLIENT_SECRET: 'secret', SESSION_EPOCH: '1' } }))
vi.mock('../services/oauth-identity.service.js', () => ({ resolveIdentity: mocks.resolve }))
import { startOAuth, finishOAuth } from '../controllers/oauth.controller.js'
function response() {
  const res = { locals: { requestId: 'test-reference' }, clearCookie: vi.fn(), cookie: vi.fn(), set: vi.fn(), redirect: vi.fn(), status: vi.fn(), json: vi.fn() }
  for (const fn of [res.clearCookie, res.cookie, res.set, res.redirect, res.status, res.json]) fn.mockReturnValue(res)
  return res
}
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetAllMocks() })
describe('GitHub OAuth complete protocol with simulated upstream', () => {
  it('uses standard consent without forcing repeat authorization or repository access', async () => {
    const start = response()
    await startOAuth({ params: { provider: 'github' } } as unknown as Request, start as unknown as Response)
    const url = new URL(start.redirect.mock.calls[0][0])
    expect(url.searchParams.get('scope')).toBe('read:user user:email')
    expect(url.searchParams.has('prompt')).toBe(false)
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
  })
  it.each(['https://attacker.example', 'https://github.com', ''])('rejects an invalid or missing authorization issuer: %s', async issuer => {
    const start = response()
    await startOAuth({ params: { provider: 'github' } } as unknown as Request, start as unknown as Response)
    const state = new URL(start.redirect.mock.calls[0][0]).searchParams.get('state')!
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock)
    const query = new URLSearchParams({ code: 'test-code', state, ...(issuer ? { iss: issuer } : {}) })
    const finish = response()
    await finishOAuth({ params: { provider: 'github' }, cookies: { oauth_github: start.cookie.mock.calls[0][1] }, originalUrl: `/api/auth/oauth/github/callback?${query}` } as unknown as Request, finish as unknown as Response)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(mocks.resolve).not.toHaveBeenCalled()
    expect(finish.cookie).not.toHaveBeenCalled()
    expect(finish.redirect).toHaveBeenCalledWith(expect.stringContaining('oauth_error=failed'))
  })
  it.each([true, false])('requires verified provider email before issuing a session: verified=%s', async verified => {
    const start = response()
    await startOAuth({ params: { provider: 'github' } } as unknown as Request, start as unknown as Response)
    const state = new URL(start.redirect.mock.calls[0][0]).searchParams.get('state')!
    const cookie = start.cookie.mock.calls[0][1]
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input)
      if (url.includes('/login/oauth/access_token')) return Response.json({ access_token: 'test-access-token', token_type: 'bearer', scope: 'read:user,user:email' })
      if (url.endsWith('/user/emails')) return Response.json([{ email: 'user@example.com', primary: true, verified }])
      if (url.endsWith('/user')) return Response.json({ id: 123, login: 'test-user', name: 'Test User' })
      throw new Error('Unexpected endpoint')
    })
    vi.stubGlobal('fetch', fetchMock)
    mocks.resolve.mockResolvedValue({ id: 'user', email: 'user@example.com', passwordHash: 'hash' })
    const finish = response()
    await finishOAuth({ params: { provider: 'github' }, cookies: { oauth_github: cookie }, originalUrl: `/api/auth/oauth/github/callback?code=test-code&state=${state}&iss=https%3A%2F%2Fgithub.com%2Flogin%2Foauth` } as unknown as Request, finish as unknown as Response)
    if (!verified) {
      expect(mocks.resolve).not.toHaveBeenCalled()
      expect(finish.cookie).not.toHaveBeenCalled()
      expect(finish.redirect).toHaveBeenCalledWith(expect.stringContaining('oauth_error=failed'))
      return
    }
    expect(mocks.resolve).toHaveBeenCalledWith({ provider: 'github', subject: '123', email: 'user@example.com', name: 'Test User' })
    expect(finish.cookie).toHaveBeenCalledWith('lifetracker_session', expect.any(String), expect.objectContaining({ httpOnly: true }))
    expect(finish.redirect).toHaveBeenCalledWith('https://app.example.com/login?welcome=1')
  })
})
