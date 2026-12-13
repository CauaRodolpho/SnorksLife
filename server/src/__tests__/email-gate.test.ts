import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Request, Response } from 'express'
const mocks = vi.hoisted(() => ({ authenticate: vi.fn(), create: vi.fn(), send: vi.fn() }))
vi.mock('../config/env.js', () => ({ env: { EMAIL_VERIFICATION_REQUIRED: false, RESEND_API_KEY: 'test-mail-key', AUTH_EMAIL_FROM: 'test@example.invalid' } }))
vi.mock('../config/prisma.js', () => ({ prisma: {} }))
vi.mock('../services/auth.service.js', () => ({ authenticateUser: mocks.authenticate, createUser: mocks.create }))
vi.mock('../services/email-verification.service.js', () => ({ sendVerification: mocks.send }))
import { login, register } from '../controllers/auth.controller.js'
function res() { return { status: vi.fn().mockReturnThis(), json: vi.fn(), cookie: vi.fn() } }
beforeEach(() => vi.resetAllMocks())
describe('mandatory email confirmation', () => {
  it('does not issue a session for correct credentials before confirmation', async () => {
    mocks.authenticate.mockResolvedValue({ id: 'user', emailVerifiedAt: null })
    const response = res()
    await login({ body: { email: 'a@example.com', password: 'correct-password' } } as Request, response as unknown as Response)
    expect(response.status).toHaveBeenCalledWith(403)
    expect(response.cookie).not.toHaveBeenCalled()
  })
  it('creates an unverified account and requests mail without creating a session', async () => {
    mocks.create.mockResolvedValue({ id: 'user', email: 'a@example.com', sessionVersion: 'version' })
    mocks.send.mockResolvedValue(undefined)
    const response = res()
    await register({ body: { name: 'Test User', email: 'a@example.com', password: 'correct-password' } } as Request, response as unknown as Response)
    expect(response.status).toHaveBeenCalledWith(202)
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ verificationRequired: true }))
    expect(response.cookie).not.toHaveBeenCalled()
  })
})
