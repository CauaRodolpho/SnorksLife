/// <reference types="vite/client" />
import { beforeEach, describe, expect, it, vi } from 'vitest'

const sdk = vi.hoisted(() => ({
  user: { emailVerified: false, getIdToken: vi.fn() },
  create: vi.fn(), update: vi.fn(), send: vi.fn(), login: vi.fn(), reload: vi.fn(),
  exchange: vi.fn(), signOut: vi.fn(), apply: vi.fn(),
}))
vi.mock('firebase/app', () => ({ getApps: () => [], initializeApp: vi.fn(), getApp: vi.fn() }))
vi.mock('firebase/auth', () => ({
  getAuth: () => ({ currentUser: sdk.user, authStateReady: async () => {} }),
  browserLocalPersistence: {}, setPersistence: vi.fn(),
  createUserWithEmailAndPassword: sdk.create, updateProfile: sdk.update,
  sendEmailVerification: sdk.send, signInWithEmailAndPassword: sdk.login,
  reload: sdk.reload, signOut: sdk.signOut, applyActionCode: sdk.apply,
  GoogleAuthProvider: vi.fn(), signInWithPopup: vi.fn(), sendPasswordResetEmail: vi.fn(),
}))
vi.mock('../../../src/services/http', () => ({ http: sdk.exchange }))

beforeEach(() => {
  vi.resetModules(); vi.clearAllMocks()
  for (const key of ['PROJECT_ID', 'API_KEY', 'AUTH_DOMAIN', 'APP_ID']) vi.stubEnv(`VITE_FIREBASE_${key}`, 'test-public-config')
  vi.stubGlobal('window', { location: { origin: 'https://example.com' } })
  sdk.user.emailVerified = false
  sdk.create.mockResolvedValue({ user: sdk.user })
  sdk.user.getIdToken.mockResolvedValue('verified-test-token')
})

describe('Firebase email confirmation client', () => {
  it('sends confirmation after signup without requesting an app session', async () => {
    const { firebaseRegister } = await import('../../../src/features/auth/firebase-auth')
    const result = await firebaseRegister(' Test ', 'test@example.com', 'test-password')
    expect(sdk.create).toHaveBeenCalledWith(expect.anything(), 'test@example.com', 'test-password')
    expect(sdk.update).toHaveBeenCalledWith(sdk.user, { displayName: 'Test' })
    expect(sdk.send).toHaveBeenCalledWith(sdk.user, { url: 'https://example.com/auth/firebase/action' })
    expect(result.verificationRequired).toBe(true)
    expect(sdk.exchange).not.toHaveBeenCalled()
  })
  it('blocks email login before verification', async () => {
    const { firebaseLogin } = await import('../../../src/features/auth/firebase-auth')
    await expect(firebaseLogin('test@example.com', 'test-password')).rejects.toThrow('Confirme seu e-mail')
    expect(sdk.exchange).not.toHaveBeenCalled()
  })
  it('exchanges a freshly refreshed token only after verification', async () => {
    sdk.user.emailVerified = true
    sdk.exchange.mockResolvedValue({ user: { id: 'test' } })
    const { firebaseLogin } = await import('../../../src/features/auth/firebase-auth')
    await firebaseLogin('test@example.com', 'test-password')
    expect(sdk.user.getIdToken).toHaveBeenCalledWith(true)
    expect(sdk.exchange).toHaveBeenCalledWith('/auth/firebase/session', {
      method: 'POST', body: JSON.stringify({ idToken: 'verified-test-token' }),
    })
    expect(sdk.signOut).toHaveBeenCalled()
  })
  it('reports delivery failure without opening an app session', async () => {
    sdk.send.mockRejectedValueOnce(new Error('delivery unavailable'))
    const { firebaseRegister } = await import('../../../src/features/auth/firebase-auth')
    await expect(firebaseRegister('Test', 'test@example.com', 'test-password')).rejects.toThrow('delivery unavailable')
    expect(sdk.exchange).not.toHaveBeenCalled()
  })
})
