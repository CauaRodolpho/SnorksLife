import { initializeApp, getApp, getApps } from 'firebase/app'
import { applyActionCode, checkActionCode, browserLocalPersistence, createUserWithEmailAndPassword, getAuth, GoogleAuthProvider, reload, sendEmailVerification, sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from 'firebase/auth'
import { http } from '../../services/http'
import type { AuthResponse } from './auth.types'

export const firebaseProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined
export const firebaseConfigured = !!(firebaseProjectId && import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_AUTH_DOMAIN && import.meta.env.VITE_FIREBASE_APP_ID)
let ready: Promise<ReturnType<typeof getAuth>> | undefined
async function authClient() {
  if (!firebaseConfigured) throw new Error('Este acesso ainda está sendo configurado.')
  ready ??= (async () => {
    const name = 'snorkslife-web'
    const app = getApps().some(app => app.name === name) ? getApp(name) : initializeApp({ apiKey: import.meta.env.VITE_FIREBASE_API_KEY, authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, projectId: firebaseProjectId, appId: import.meta.env.VITE_FIREBASE_APP_ID }, name)
    const auth = getAuth(app)
    auth.languageCode = 'pt-BR'
    // Retain a pending signup across email tabs; clear Firebase state after API exchange.
    await setPersistence(auth, browserLocalPersistence)
    await auth.authStateReady()
    return auth
  })()
  return ready
}

async function exchange() {
  const auth = await authClient(), user = auth.currentUser
  if (!user) throw new Error('E-mail confirmado. Entre com seu e-mail e senha para continuar neste navegador.')
  await reload(user)
  if (!user.emailVerified) throw new Error('Confirme seu e-mail pelo link recebido antes de entrar.')
  const response = await http<AuthResponse>('/auth/firebase/session', { method: 'POST', body: JSON.stringify({ idToken: await user.getIdToken(true) }) })
  await signOut(auth)
  return response
}
export class FirebaseRegistrationError extends Error {
  readonly accountCreated = true
  readonly code: string
  constructor(error: unknown) {
    super(firebaseErrorMessage(error))
    this.name = 'FirebaseRegistrationError'
    this.code = firebaseErrorCode(error)
  }
}
export async function firebaseRegister(name: string, email: string, password: string) {
  const auth = await authClient()
  const { user } = await createUserWithEmailAndPassword(auth, email, password)
  try {
    await updateProfile(user, { displayName: name.trim() })
    await sendEmailVerification(user, { url: new URL('/auth/firebase/action', window.location.origin).href })
  } catch (error) { throw new FirebaseRegistrationError(error) }
  return { verificationRequired: true as const, message: 'Conta pendente. Confira o link de confirmação enviado ao seu e-mail e também o spam.' }
}
export async function firebaseLogin(email: string, password: string) {
  await signInWithEmailAndPassword(await authClient(), email, password)
  return exchange()
}
export async function firebaseGoogle() {
  await signInWithPopup(await authClient(), new GoogleAuthProvider())
  return exchange()
}
export async function firebaseResend(email: string, password: string) {
  const auth = await authClient()
  if (!auth.currentUser || auth.currentUser.email?.toLowerCase() !== email.trim().toLowerCase()) await signInWithEmailAndPassword(auth, email, password)
  if (!auth.currentUser) throw new Error('Entre novamente para solicitar o link.')
  if (auth.currentUser.emailVerified) throw new Error('Este e-mail já foi confirmado. Entre normalmente.')
  await sendEmailVerification(auth.currentUser, { url: new URL('/auth/firebase/action', window.location.origin).href })
}
export async function firebaseConfirmAction(code?: string) {
  const auth = await authClient()
  if (code) {
    const action = await checkActionCode(auth, code)
    if (action.operation !== 'VERIFY_EMAIL') throw new Error('Este link não é de confirmação de e-mail.')
    await applyActionCode(auth, code)
    if (!auth.currentUser || auth.currentUser.email?.toLowerCase() !== action.data.email?.toLowerCase()) return { verificationConfirmed: true as const }
  }
  return exchange()
}
export async function firebaseRecover(email: string) {
  await sendPasswordResetEmail(await authClient(), email, { url: new URL('/login', window.location.origin).href })
}
export async function firebaseClearPending() {
  if (firebaseConfigured) await signOut(await authClient())
}
function firebaseErrorCode(error: unknown) {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''
  return /^auth\/[a-z-]+$/.test(code) ? code : ''
}
export function firebaseErrorMessage(error: unknown) {
  const code = firebaseErrorCode(error)
  const messages: Record<string,string> = {
    'auth/invalid-credential': 'Não foi possível entrar. Confira o e-mail e a senha.',
    'auth/email-already-in-use': 'Este e-mail já foi cadastrado no serviço de acesso. Entre ou solicite outra confirmação.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde antes de tentar novamente.',
    'auth/popup-closed-by-user': 'A janela do Google foi fechada antes de concluir.',
    'auth/popup-blocked': 'Permita a janela de login do Google no navegador.',
    'auth/unauthorized-domain': 'Este domínio ainda não foi autorizado na configuração do login.',
    'auth/operation-not-allowed': 'O acesso por e-mail e senha está desativado no Firebase. Ative esse método em Authentication → Método de login.',
    'auth/password-does-not-meet-requirements': 'A senha não atende à política configurada no Firebase. Use uma senha mais longa com letras, números e símbolo.',
    'auth/network-request-failed': 'Não foi possível conectar ao Firebase. Confira a conexão e se alguma extensão bloqueia a solicitação.',
    'auth/invalid-email': 'Informe um endereço de e-mail válido.',
    'auth/invalid-continue-uri': 'O endereço de retorno da confirmação está inválido na configuração do Firebase.',
    'auth/unauthorized-continue-uri': 'O endereço de retorno da confirmação precisa ser autorizado no Firebase.',
    'auth/quota-exceeded': 'A cota de envio do Firebase foi atingida. Aguarde antes de solicitar outra confirmação.',
    'auth/invalid-api-key': 'A configuração pública do Firebase não foi aceita. É necessário revisar a chave do aplicativo.',
    'auth/app-not-authorized': 'Este aplicativo não está autorizado a usar a configuração do Firebase.',
    'auth/weak-password': 'Use uma senha mais forte, com pelo menos oito caracteres.',
    'auth/expired-action-code': 'O link expirou. Solicite outro na tela de login.',
    'auth/invalid-action-code': 'Link inválido ou já utilizado. Tente entrar novamente.',
  }
  return messages[code] ?? (code ? `Não foi possível concluir o acesso (${code}). Tente novamente.` : error instanceof Error ? error.message : 'Não foi possível concluir o acesso.')
}
