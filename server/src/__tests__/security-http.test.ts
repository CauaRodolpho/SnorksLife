import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { once } from 'node:events'
import type { Server } from 'node:http'
vi.mock('../config/env.js', () => ({ env: {
  NODE_ENV: 'production', JWT_SECRET: 'test-only-secret-'.repeat(5), SESSION_EPOCH: 'security-test',
  CLIENT_URL: 'https://app.example.com', TRUST_PROXY: 0,
} }))
vi.mock('../config/prisma.js', () => ({ prisma: { user: { findUnique: vi.fn().mockResolvedValue(null) } } }))
import { app } from '../app.js'
let server: Server, base: string
beforeAll(async () => {
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('No local listener')
  base = `http://127.0.0.1:${address.port}/api`
})
afterAll(async () => { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())) })
describe('security over local HTTP with mocked database', () => {
  it.each(['/tasks', '/goals', '/finance/transactions', '/account/profile', '/privacy/export', '/auth/me'])('refuses unauthenticated %s', async path => {
    expect((await fetch(base + path)).status).toBe(401)
  })
  it('rejects a forged session cookie', async () => {
    expect((await fetch(base + '/auth/me', { headers: { Cookie: 'lifetracker_session=forged.token.value' } })).status).toBe(401)
  })
  it.each([undefined, 'https://evil.example', 'null'])('blocks write Origin %s in production', async origin => {
    const headers: Record<string,string> = { 'Content-Type': 'application/json' }
    if (origin !== undefined) headers.Origin = origin
    expect((await fetch(base + '/auth/logout', { method: 'POST', headers, body: '{}' })).status).toBe(403)
  })
  it('allows logout from the configured origin', async () => {
    const response = await fetch(base + '/auth/logout', { method: 'POST', headers: { Origin: 'https://app.example.com' } })
    expect(response.status).toBe(204)
    expect(response.headers.get('set-cookie')).toMatch(/HttpOnly.*Secure.*SameSite=Strict/i)
  })
  it('rejects an oversized request', async () => {
    const response = await fetch(base + '/auth/login', { method: 'POST', headers: { Origin: 'https://app.example.com', 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'a'.repeat(1024 * 1024) }) })
    expect(response.status).toBe(413)
  })
  it('returns generic parsing errors without stack traces', async () => {
    const response = await fetch(base + '/auth/login', { method: 'POST', headers: { Origin: 'https://app.example.com', 'Content-Type': 'application/json' }, body: '{invalid' })
    expect(response.status).toBe(400)
    const body = await response.json()
    expect(body.message).toBe('Requisição inválida.')
    expect(body.stack).toBeUndefined()
  })
  it('sets security headers and does not allow an attacker CORS origin', async () => {
    const response = await fetch(base + '/health', { headers: { Origin: 'https://evil.example' } })
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('x-frame-options')).toBe('DENY')
    expect(response.headers.get('strict-transport-security')).toContain('max-age=31536000')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('access-control-allow-origin')).not.toBe('https://evil.example')
  })
  it('refuses an unconfigured OAuth provider', async () => {
    expect((await fetch(base + '/auth/oauth/google', { redirect: 'manual' })).status).toBe(503)
  })
})
