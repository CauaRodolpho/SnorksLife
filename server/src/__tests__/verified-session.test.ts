import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Request, Response } from 'express'
const mocks = vi.hoisted(() => ({ user: vi.fn() }))
vi.mock('../config/prisma.js', () => ({ prisma: { user: { findUnique: mocks.user } } }))
vi.mock('../utils/jwt.js', () => ({ verifySession: () => ({ sub: 'user', version: 'version' }), passwordSessionVersion: () => 'version' }))
import { requireAuth } from '../middleware/auth.middleware.js'
beforeEach(() => vi.resetAllMocks())
describe('confirmed email required for private API', () => {
  it.each([false, true])('allows only confirmed sessions: confirmed=%s', async confirmed => {
    mocks.user.mockResolvedValue({ passwordHash: 'hash', email: 'user@example.com', emailVerifiedAt: confirmed ? new Date() : null })
    const req = { cookies: { lifetracker_session: 'signed-cookie' } } as unknown as Request
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }, next = vi.fn()
    await requireAuth(req, res as unknown as Response, next)
    if (confirmed) expect(next).toHaveBeenCalledOnce()
    else { expect(res.status).toHaveBeenCalledWith(401); expect(next).not.toHaveBeenCalled() }
  })
})
