import { http } from '@/services/http'
import type { AuthResponse } from './auth.types'

export function getCurrentUser() {
  return http<AuthResponse>('/auth/me')
}

export function login(input: { email: string; password: string }) {
  return http<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function register(input: { name: string; email: string; password: string }) {
  return http<AuthResponse | { verificationRequired: true; message: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export async function logout() {
  await http<void>('/auth/logout', { method: 'POST' })
  const firebase = await import('./firebase-auth')
  await firebase.firebaseClearPending()
}
