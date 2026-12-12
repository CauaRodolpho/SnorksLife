import { describe, expect, it, vi } from 'vitest'
vi.mock('../config/env.js', () => ({ env: { JWT_SECRET: 'test-secret-'.repeat(6), NODE_ENV: 'test', SESSION_EPOCH: 'reset-2' } }))
import jwt from 'jsonwebtoken'
import { signSession, verifySession } from '../utils/jwt.js'
const payload = { sub: 'user-1', email: 'user@example.com', version: 'hash' }
describe('global session revocation', () => {
  it.each(['expired', 'wrong-signature', 'wrong-issuer', 'wrong-algorithm', 'missing-version'])('rejects %s', kind => {
    const token = jwt.sign({ ...payload, version: kind === 'missing-version' ? undefined : payload.version, epoch: 'reset-2' }, kind === 'wrong-signature' ? 'attacker-key' : 'test-secret-'.repeat(6), {
      algorithm: kind === 'wrong-algorithm' ? 'HS384' : 'HS256',
      issuer: kind === 'wrong-issuer' ? 'attacker' : 'lifetracker-api', audience: 'lifetracker-web', expiresIn: kind === 'expired' ? -1 : 300,
    })
    expect(() => verifySession(token)).toThrow()
  })
  it('accepts newly issued sessions', () => { expect(verifySession(signSession(payload)).sub).toBe('user-1') })
  it('rejects all earlier sessions without changing user data', () => {
    for (const epoch of [undefined, 'reset-1']) {
      const token = jwt.sign({ ...payload, epoch }, 'test-secret-'.repeat(6), { algorithm: 'HS256', issuer: 'lifetracker-api', audience: 'lifetracker-web', expiresIn: '7d' })
      expect(() => verifySession(token)).toThrow('REVOKED_SESSION')
    }
  })
  it('rejects tokens for a different audience', () => {
    expect(() => verifySession(jwt.sign({ ...payload, epoch: 'reset-2' }, 'test-secret-'.repeat(6), { audience: 'another-app' }))).toThrow()
  })
})
