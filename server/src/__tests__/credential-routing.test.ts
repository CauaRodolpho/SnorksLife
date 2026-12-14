import { describe, expect, it, vi } from 'vitest'
import { submitCredentials } from '../../../src/features/auth/submit-credentials'

const input = { name: 'Test', email: 'test@example.com', password: 'test-only-password' }
function methods() {
  return {
    firebaseLogin: vi.fn(), firebaseRegister: vi.fn(),
    login: vi.fn(), register: vi.fn(),
  }
}

describe('email form provider routing', () => {
  it('creates a pending Firebase account, without calling legacy registration', async () => {
    const access = methods()
    access.firebaseRegister.mockResolvedValue({ verificationRequired: true, message: 'Check email' })
    const result = await submitCredentials(false, true, input, access)
    expect(access.firebaseRegister).toHaveBeenCalledWith(input.name, input.email, input.password)
    expect(access.register).not.toHaveBeenCalled()
    expect(result).toEqual({ verificationRequired: true, message: 'Check email' })
    expect(result).not.toHaveProperty('user')
  })
  it('uses Firebase email login when enabled', async () => {
    const access = methods()
    await submitCredentials(true, true, input, access)
    expect(access.firebaseLogin).toHaveBeenCalledWith(input.email, input.password)
    expect(access.login).not.toHaveBeenCalled()
  })
  it('does not bypass a Firebase verification failure using the old API', async () => {
    const access = methods()
    access.firebaseLogin.mockRejectedValue(new Error('Confirm email first'))
    await expect(submitCredentials(true, true, input, access)).rejects.toThrow('Confirm email first')
    expect(access.login).not.toHaveBeenCalled()
    expect(access.register).not.toHaveBeenCalled()
  })
  it('preserves the explicitly selected legacy login', async () => {
    const access = methods()
    await submitCredentials(true, false, input, access)
    expect(access.login).toHaveBeenCalledWith(input)
    expect(access.firebaseLogin).not.toHaveBeenCalled()
  })
})
