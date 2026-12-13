import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Request, Response } from 'express'
const mocks = vi.hoisted(() => ({ enabled: true, request: vi.fn(), verify: vi.fn() }))
vi.mock('../config/env.js', () => ({ env: { get EMAIL_CODE_LOGIN_ENABLED() { return mocks.enabled } } }))
vi.mock('../services/email-login.service.js', () => ({ requestEmailLogin: mocks.request, verifyEmailLogin: mocks.verify }))
vi.mock('../utils/jwt.js', () => ({ passwordSessionVersion: () => 'version', signSession: () => 'signed-session', sessionCookieOptions: { httpOnly: true } }))
import { requestLoginCode, confirmLoginCode } from '../controllers/email-login.controller.js'
const response = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn(), cookie: vi.fn() })
beforeEach(() => { vi.resetAllMocks(); mocks.enabled = true })
describe('email login controller', () => {
  it('announces request generically without issuing a session', async () => {
    const res = response()
    await requestLoginCode({ body: { email: 'user@example.com' } } as Request, res as unknown as Response)
    expect(res.status).toHaveBeenCalledWith(202)
    expect(res.cookie).not.toHaveBeenCalled()
  })
  it('does not issue cookies when confirmation fails', async () => {
    mocks.verify.mockResolvedValue(null); const res = response()
    await confirmLoginCode({ body: { email: 'user@example.com', code: '012345' } } as Request, res as unknown as Response)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.cookie).not.toHaveBeenCalled()
  })
  it('issues a session only after confirmation and never returns password hashes', async () => {
    mocks.verify.mockResolvedValue({ id: 'user', name: 'User', email: 'user@example.com', passwordHash: 'secret-hash' }); const res = response()
    await confirmLoginCode({ body: { email: 'user@example.com', code: '012345' } } as Request, res as unknown as Response)
    expect(res.cookie).toHaveBeenCalledWith('lifetracker_session', 'signed-session', { httpOnly: true })
    expect(res.json).toHaveBeenCalledWith({ user: { id: 'user', name: 'User', email: 'user@example.com' } })
  })
  it('fails closed when mail login is disabled', async () => {
    mocks.enabled = false; const res = response()
    await requestLoginCode({ body: { email: 'user@example.com' } } as Request, res as unknown as Response)
    await confirmLoginCode({ body: { email: 'user@example.com', code: '012345' } } as Request, res as unknown as Response)
    expect(res.status).toHaveBeenCalledWith(503)
    expect(mocks.request).not.toHaveBeenCalled(); expect(mocks.verify).not.toHaveBeenCalled()
  })
  it.each(['123', '1234567', 'abcdef'])('refuses malformed code %s', async code => {
    const res = response()
    await confirmLoginCode({ body: { email: 'user@example.com', code } } as Request, res as unknown as Response)
    expect(res.status).toHaveBeenCalledWith(400); expect(mocks.verify).not.toHaveBeenCalled()
  })
})
