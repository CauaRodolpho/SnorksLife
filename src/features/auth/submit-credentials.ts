import type { AuthResponse } from './auth.types'

type PendingVerification = { verificationRequired: true; message: string }
type Credentials = { name: string; email: string; password: string }
type AccessMethods = {
  firebaseLogin: (email: string, password: string) => Promise<AuthResponse>
  firebaseRegister: (name: string, email: string, password: string) => Promise<PendingVerification>
  login: (input: Credentials) => Promise<AuthResponse>
  register: (input: Credentials) => Promise<AuthResponse | PendingVerification>
}

// Never retry an unsuccessful Firebase request through the legacy password API.
export function submitCredentials(isLogin: boolean, useFirebase: boolean, input: Credentials, methods: AccessMethods) {
  if (useFirebase) return isLogin
    ? methods.firebaseLogin(input.email, input.password)
    : methods.firebaseRegister(input.name, input.email, input.password)
  return isLogin ? methods.login(input) : methods.register(input)
}
