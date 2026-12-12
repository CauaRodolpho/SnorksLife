import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ findUnique: vi.fn(), compare: vi.fn() }))
vi.mock('../config/prisma.js', () => ({ prisma: { user: { findUnique: mocks.findUnique } } }))
vi.mock('bcryptjs', () => ({ default: { hashSync: () => 'dummy-cost-12-hash', compare: mocks.compare } }))
vi.mock('../utils/jwt.js', () => ({ passwordSessionVersion: () => 'version' }))
import { authenticateUser } from '../services/auth.service.js'
import { newPasswordSchema } from '../validators/password.validators.js'
beforeEach(() => vi.clearAllMocks())
describe('authentication hardening', () => {
  it('performs a password comparison even when email does not exist', async () => {
    mocks.findUnique.mockResolvedValue(null); mocks.compare.mockResolvedValue(false)
    expect(await authenticateUser({ email: 'absent@example.com', password: 'attempt' })).toBeNull()
    expect(mocks.compare).toHaveBeenCalledWith('attempt', 'dummy-cost-12-hash')
  })
  it('does not authenticate an absent account even if dummy comparison succeeds', async () => {
    mocks.findUnique.mockResolvedValue(null); mocks.compare.mockResolvedValue(true)
    expect(await authenticateUser({ email: 'absent@example.com', password: 'attempt' })).toBeNull()
  })
  it('rejects passwords longer than 72 UTF-8 bytes without rejecting valid accented passwords', () => {
    expect(newPasswordSchema.safeParse('é'.repeat(37)).success).toBe(false)
    expect(newPasswordSchema.safeParse('é'.repeat(36)).success).toBe(true)
    expect(newPasswordSchema.safeParse('a'.repeat(72)).success).toBe(true)
    expect(newPasswordSchema.safeParse('a'.repeat(73)).success).toBe(false)
  })
})
