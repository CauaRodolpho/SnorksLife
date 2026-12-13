import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ findUnique: vi.fn(), updateMany: vi.fn() }))
vi.mock('../config/prisma.js', () => ({ prisma: { user: mocks } }))
vi.mock('../config/env.js', () => ({ env: { JWT_SECRET: 'test-only-key'.repeat(5), RESEND_API_KEY: 'test-mail-key', AUTH_EMAIL_FROM: 'test@example.invalid' } }))
import { emailLoginHash, requestEmailLogin, verifyEmailLogin } from '../services/email-login.service.js'
const email = 'user@example.com', code = '012345'
const user = () => ({ id: 'user', email, name: 'User', createdAt: new Date(), passwordHash: 'password-hash', emailLoginCodeHash: emailLoginHash(email, 'password-hash', code), emailLoginCodeExpiresAt: new Date(Date.now() + 60000) })
beforeEach(() => vi.resetAllMocks())
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })
describe('email code login security', () => {
  it('binds the keyed hash to email and password version', () => {
    expect(emailLoginHash(email, 'hash', code)).not.toBe(emailLoginHash('other@example.com', 'hash', code))
    expect(emailLoginHash(email, 'hash', code)).not.toBe(emailLoginHash(email, 'changed', code))
    expect(emailLoginHash(email.toUpperCase(), 'hash', code)).toBe(emailLoginHash(email, 'hash', code))
  })
  it('sends six digits and stores only a digest with ten-minute expiry', async () => {
    mocks.findUnique.mockResolvedValue(user()); mocks.updateMany.mockResolvedValue({ count: 1 })
    const send = vi.fn().mockResolvedValue({ ok: true }); vi.stubGlobal('fetch', send)
    expect(await requestEmailLogin(email)).toBeUndefined()
    const body = JSON.parse(send.mock.calls[0][1].body), sentCode = body.text.match(/\b\d{6}\b/)[0]
    const args = mocks.updateMany.mock.calls[0][0]
    expect(args.data.emailLoginCodeHash).toBe(emailLoginHash(email, 'password-hash', sentCode))
    expect(args.data.emailLoginCodeHash).not.toBe(sentCode)
    expect(args.data.emailLoginCodeExpiresAt - args.data.emailLoginCodeSentAt).toBe(600000)
    expect(args.where.OR[1].emailLoginCodeSentAt.lt).toBeInstanceOf(Date)
  })
  it.each(['missing', 'cooldown'])('does not send for %s', async reason => {
    mocks.findUnique.mockResolvedValue(reason === 'missing' ? null : user())
    mocks.updateMany.mockResolvedValue({ count: 0 })
    const send = vi.fn(); vi.stubGlobal('fetch', send)
    expect(await requestEmailLogin(email)).toBeUndefined()
    expect(send).not.toHaveBeenCalled()
  })
  it('invalidates failed delivery without clearing account cooldown', async () => {
    mocks.findUnique.mockResolvedValue(user()); mocks.updateMany.mockResolvedValue({ count: 1 })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false })); vi.spyOn(console, 'warn').mockImplementation(() => {})
    await requestEmailLogin(email)
    const cleanup = mocks.updateMany.mock.calls[1][0]
    expect(cleanup.where.emailLoginCodeHash).toBe(mocks.updateMany.mock.calls[0][0].data.emailLoginCodeHash)
    expect(cleanup.data).toEqual({ emailLoginCodeHash: null, emailLoginCodeExpiresAt: null })
  })
  it('counts an incorrect guess without issuing a user', async () => {
    mocks.findUnique.mockResolvedValue(user()); mocks.updateMany.mockResolvedValue({ count: 1 })
    expect(await verifyEmailLogin(email, '999999')).toBeNull()
    expect(mocks.updateMany).toHaveBeenCalledTimes(1)
    expect(mocks.updateMany.mock.calls[0][0]).toMatchObject({ where: { emailLoginCodeAttempts: { lt: 5 } }, data: { emailLoginCodeAttempts: { increment: 1 } } })
  })
  it('rejects a correct code if the attempt budget is exhausted', async () => {
    mocks.findUnique.mockResolvedValue(user()); mocks.updateMany.mockResolvedValue({ count: 0 })
    expect(await verifyEmailLogin(email, code)).toBeNull()
    expect(mocks.updateMany).toHaveBeenCalledTimes(1)
  })
  it('refuses expired and absent codes before mutation', async () => {
    mocks.findUnique.mockResolvedValue({ ...user(), emailLoginCodeExpiresAt: new Date(0) })
    expect(await verifyEmailLogin(email, code)).toBeNull()
    mocks.findUnique.mockResolvedValue(null)
    expect(await verifyEmailLogin(email, code)).toBeNull()
    expect(mocks.updateMany).not.toHaveBeenCalled()
  })
  it('refuses a copied code for a different account', async () => {
    mocks.findUnique.mockResolvedValue({ ...user(), email: 'other@example.com' }); mocks.updateMany.mockResolvedValue({ count: 1 })
    expect(await verifyEmailLogin('other@example.com', code)).toBeNull()
  })
  it('allows only one concurrent consumption of the same code', async () => {
    mocks.findUnique.mockResolvedValue(user())
    let consumed = false
    mocks.updateMany.mockImplementation(async args => {
      if (args.data.emailLoginCodeAttempts) return { count: 1 }
      if (consumed) return { count: 0 }
      consumed = true
      expect(args.data.emailLoginCodeHash).toBeNull()
      expect(args.data.emailVerifiedAt).toBeInstanceOf(Date)
      return { count: 1 }
    })
    const results = await Promise.all([verifyEmailLogin(email, code), verifyEmailLogin(email, code)])
    expect(results.filter(Boolean)).toHaveLength(1)
    expect(results.find(Boolean)).toMatchObject({ id: 'user' })
  })
})
