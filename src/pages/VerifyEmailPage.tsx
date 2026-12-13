import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Activity } from 'lucide-react'
import { ApiError, http } from '@/services/http'
import type { AuthResponse } from '@/features/auth/auth.types'
import { useAuthStore } from '@/store/auth.store'
import './AuthPage.css'

export function VerifyEmailPage() {
  const submitted = useRef(false)
  const navigate = useNavigate()
  const setUser = useAuthStore(state => state.setUser)
  const [token] = useState(() => {
    const value = new URLSearchParams(window.location.hash.slice(1)).get('token') ?? ''
    return value
  })
  useEffect(() => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    if (!token) { setMessage('Este link não contém um código de confirmação válido. Solicite outro no login.'); setState('error'); return }
    if (!submitted.current) { submitted.current = true; void confirm() }
  }, [token])
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('Confirme seu endereço para acessar sua conta.')
  async function confirm() {
    setState('loading')
    try {
      const result = await http<AuthResponse>('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) })
      setUser(result.user); setMessage('E-mail confirmado. Abrindo seu painel...'); setState('success')
      navigate('/dashboard', { replace: true })
    } catch (error) { setMessage(error instanceof ApiError ? error.message : 'Não foi possível confirmar seu e-mail.'); setState('error') }
  }
  return <main className="auth-scene"><header className="auth-header"><Link to="/" className="auth-logo"><Activity/>SnorksLife</Link></header><div className="auth-verification-layout"><section className="auth-form"><div className="auth-form-mark"><Activity/></div><h1>Confirme seu e-mail</h1><p className={state === 'error' ? 'auth-error' : 'auth-form-description'} role="status">{message}</p>{(state === 'idle' || state === 'loading') && <button className="auth-submit" onClick={confirm} disabled={!token || state === 'loading'}>{state === 'loading' ? 'Confirmando...' : 'Confirmar e-mail'}</button>}<Link to="/login" className="auth-recover">{state === 'success' ? 'Entrar na minha conta' : 'Voltar ao login'}</Link></section></div></main>
}
