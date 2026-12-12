import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ account: vi.fn(), user: vi.fn(), create: vi.fn() }))
vi.mock('../config/prisma.js', () => ({ prisma: { oAuthAccount: { findUnique: mocks.account }, user: { findUnique: mocks.user, create: mocks.create } } }))
import { resolveIdentity } from '../services/oauth-identity.service.js'
const identity = { provider: 'github' as const, subject: '123', email: 'A@example.com', name: 'Name' }
beforeEach(() => vi.resetAllMocks())
describe('OAuth account isolation', () => {
  it('resolves by provider and immutable subject, not email', async () => {
    mocks.account.mockResolvedValue({ user: { id: 'original', email: 'a@example.com', emailVerifiedAt: new Date() } })
    expect(await resolveIdentity(identity)).toMatchObject({ id: 'original' })
    expect(mocks.user).not.toHaveBeenCalled()
  })
  it('does not attach a provider to an existing local account based on email', async () => {
    mocks.account.mockResolvedValue(null); mocks.user.mockResolvedValue({ id: 'victim' })
    await expect(resolveIdentity(identity)).rejects.toThrow('ACCOUNT_EXISTS')
    expect(mocks.create).not.toHaveBeenCalled()
  })
  it('creates a new account with an unguessable hashed local password', async () => {
    mocks.account.mockResolvedValue(null); mocks.user.mockResolvedValue(null); mocks.create.mockResolvedValue({ id: 'new' })
    await resolveIdentity(identity)
    const data = mocks.create.mock.calls[0][0].data
    expect(data.email).toBe('a@example.com')
    expect(data.passwordHash).toMatch(/^\$2/)
    expect(data.oauthAccounts.create).toEqual({ provider: 'github', providerAccountId: '123' })
  })
})
