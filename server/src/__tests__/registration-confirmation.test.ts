import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Request, Response } from 'express'
const mocks = vi.hoisted(() => ({ ready: true, confirm: vi.fn(), create: vi.fn() }))
vi.mock('../config/env.js', () => ({ env: { EMAIL_VERIFICATION_REQUIRED: false, get RESEND_API_KEY() { return mocks.ready ? 'test-key' : undefined }, get AUTH_EMAIL_FROM() { return mocks.ready ? 'test@example.invalid' : undefined } } }))
vi.mock('../config/prisma.js', () => ({ prisma: {} }))
vi.mock('../services/email-verification.service.js', () => ({ confirmEmail: mocks.confirm, sendVerification: vi.fn() }))
vi.mock('../services/auth.service.js', () => ({ createUser: mocks.create, authenticateUser: vi.fn() }))
vi.mock('../utils/jwt.js', () => ({ passwordSessionVersion: () => 'version', signSession: () => 'signed-session', sessionCookieOptions: { httpOnly: true } }))
import { verifyEmail } from '../controllers/email-verification.controller.js'
import { register } from '../controllers/auth.controller.js'
const res = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn(), cookie: vi.fn() })
beforeEach(() => { vi.resetAllMocks(); mocks.ready = true })
describe('mandatory signup confirmation', () => {
  it('does not create a user or a session when mail is not configured', async () => {
    mocks.ready = false; const response = res()
    await register({ body: { name: 'User Name', email: 'user@example.com', password: 'valid-password' } } as Request, response as unknown as Response)
    expect(response.status).toHaveBeenCalledWith(503)
    expect(mocks.create).not.toHaveBeenCalled(); expect(response.cookie).not.toHaveBeenCalled()
  })
  it('returns a session after one-time verification, without exposing the password hash', async () => {
    mocks.confirm.mockResolvedValue({ id: 'user', name: 'Name', email: 'user@example.com', passwordHash: 'private-hash' })
    const response = res()
    await verifyEmail({ body: { token: 'a'.repeat(43) } } as Request, response as unknown as Response)
    expect(response.cookie).toHaveBeenCalledWith('lifetracker_session', 'signed-session', { httpOnly: true })
    expect(response.json).toHaveBeenCalledWith({ user: { id: 'user', name: 'Name', email: 'user@example.com' } })
  })
  it('does not create sessions for expired, reused or unknown tokens', async () => {
    mocks.confirm.mockResolvedValue(null); const response = res()
    await verifyEmail({ body: { token: 'a'.repeat(43) } } as Request, response as unknown as Response)
    expect(response.status).toHaveBeenCalledWith(400); expect(response.cookie).not.toHaveBeenCalled()
  })
})
