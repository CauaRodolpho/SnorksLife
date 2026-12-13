import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ updateMany: vi.fn(), findUnique: vi.fn() }))
vi.mock('../config/prisma.js', () => ({ prisma: { user: mocks } }))
vi.mock('../config/env.js', () => ({ env: { RESEND_API_KEY: 'test-only-mail-key', AUTH_EMAIL_FROM: 'SnorksLife <test@example.invalid>', CLIENT_URL: 'https://app.example.com' } }))
import { confirmEmail, sendVerification, verificationHash } from '../services/email-verification.service.js'
beforeEach(() => vi.resetAllMocks())
afterEach(() => vi.unstubAllGlobals())
describe('email verification', () => {
  it('stores only a hash and sends a short-lived link via the fixed mail endpoint', async () => {
    mocks.updateMany.mockResolvedValue({ count: 1 })
    const fetchMock = vi.fn().mockResolvedValue({ ok: true }); vi.stubGlobal('fetch', fetchMock)
    await sendVerification('user', 'user@example.com')
    const [endpoint, request] = fetchMock.mock.calls[0]
    expect(endpoint).toBe('https://api.resend.com/emails')
    const body = JSON.parse(request.body)
    const link = new URL(body.text.match(/https:\/\/\S+/)[0])
    const token = new URLSearchParams(link.hash.slice(1)).get('token')!
    expect(link.origin).toBe('https://app.example.com')
    expect(link.search).toBe('')
    expect(token).toMatch(/^[\w-]{43}$/)
    const args = mocks.updateMany.mock.calls[0][0]
    expect(args.where).toMatchObject({ id: 'user', email: 'user@example.com', emailVerifiedAt: null })
    expect(args.data.emailVerificationHash).toBe(verificationHash(token))
    expect(args.data.emailVerificationExpiresAt.getTime() - args.data.emailVerificationSentAt.getTime()).toBe(30 * 60000)
    expect(JSON.stringify(args)).not.toContain(token)
  })
  it('does not send during cooldown or for a verified/missing account', async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 }); const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock)
    await sendVerification('user', 'user@example.com')
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('clears only the matching pending token if mail delivery fails', async () => {
    mocks.updateMany.mockResolvedValue({ count: 1 }); vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))
    await expect(sendVerification('user', 'user@example.com')).rejects.toThrow('EMAIL_UNAVAILABLE')
    expect(mocks.updateMany.mock.calls[1][0].where).toEqual({ id: 'user', emailVerificationHash: mocks.updateMany.mock.calls[0][0].data.emailVerificationHash })
    expect(mocks.updateMany.mock.calls[1][0].data.emailVerificationHash).toBeNull()
  })
  it('requires an unexpired pending hash and consumes it atomically', async () => {
    mocks.findUnique.mockResolvedValue({ id: 'user', email: 'user@example.com', passwordHash: 'hash' })
    mocks.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 })
    expect(await confirmEmail('a'.repeat(43))).toMatchObject({ id: 'user' })
    const args = mocks.updateMany.mock.calls[0][0]
    expect(args.where).toMatchObject({ emailVerificationHash: verificationHash('a'.repeat(43)), emailVerifiedAt: null })
    expect(args.where.emailVerificationExpiresAt.gt).toBeInstanceOf(Date)
    expect(args.data.emailVerificationHash).toBeNull()
    expect(await confirmEmail('a'.repeat(43))).toBeNull()
  })
})
