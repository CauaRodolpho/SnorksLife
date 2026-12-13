import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ verify: vi.fn(), project: 'test-project', credentialProject: 'test-project' }))
vi.mock('firebase-admin/app', () => ({ cert: vi.fn(), getApps: () => [], initializeApp: () => ({ name: 'test' }) }))
vi.mock('firebase-admin/auth', () => ({ getAuth: () => ({ verifyIdToken: mocks.verify }) }))
vi.mock('../config/env.js', () => ({ env: {
  get FIREBASE_PROJECT_ID() { return mocks.project },
  get FIREBASE_SERVICE_ACCOUNT_JSON() { return JSON.stringify({ project_id: mocks.credentialProject, client_email: 'test@example.com', private_key: 'test-only-placeholder' }) },
} }))
import { verifyFirebaseIdentity } from '../services/firebase-auth.service.js'
const claims = () => ({ uid: 'firebase-user', email: 'User@example.com', email_verified: true, name: 'Test User', auth_time: Math.floor(Date.now()/1000), firebase: { sign_in_provider: 'password' } })
beforeEach(() => { vi.clearAllMocks(); mocks.project='test-project'; mocks.credentialProject='test-project' })
describe('Firebase identity verification', () => {
  it.each(['password','google.com'])('accepts verified %s and namespaces identity by project', async provider => {
    mocks.verify.mockResolvedValue({ ...claims(), firebase: { sign_in_provider: provider } })
    expect(await verifyFirebaseIdentity('signed-id-token')).toEqual({ provider:'firebase:test-project', subject:'firebase-user', email:'user@example.com', name:'Test User' })
    expect(mocks.verify).toHaveBeenCalledWith('signed-id-token', true)
  })
  it('rejects an unconfirmed email before allowing an app identity', async () => {
    mocks.verify.mockResolvedValue({ ...claims(), email_verified: false })
    await expect(verifyFirebaseIdentity('token')).rejects.toThrow('EMAIL_NOT_VERIFIED')
  })
  it('rejects anonymous/unsupported provider tokens', async () => {
    mocks.verify.mockResolvedValue({ ...claims(), firebase: { sign_in_provider: 'anonymous' } })
    await expect(verifyFirebaseIdentity('token')).rejects.toThrow('UNSUPPORTED_PROVIDER')
  })
  it('rejects stale authentication even if token was refreshed', async () => {
    mocks.verify.mockResolvedValue({ ...claims(), auth_time: Math.floor(Date.now()/1000)-601 })
    await expect(verifyFirebaseIdentity('token')).rejects.toThrow('RECENT_LOGIN_REQUIRED')
  })
  it('rejects credentials for a different Firebase project', async () => {
    mocks.credentialProject='other-project'
    await expect(verifyFirebaseIdentity('token')).rejects.toThrow('FIREBASE_PROJECT_MISMATCH')
    expect(mocks.verify).not.toHaveBeenCalled()
  })
  it('propagates SDK signature/revocation rejection without accepting claims', async () => {
    mocks.verify.mockRejectedValue(new Error('invalid-token'))
    await expect(verifyFirebaseIdentity('token')).rejects.toThrow('invalid-token')
  })
})
