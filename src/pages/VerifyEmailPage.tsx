import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Activity } from 'lucide-react'
import { ApiError, http } from '@/services/http'
import './AuthPage.css'

export function VerifyEmailPage() {
  const [token] = useState(() => {
    const value = new URLSearchParams(window.location.hash.slice(1)).get('token') ?? ''
    return value
  })
  useEffect(() => { window.history.replaceState(null, '', window.location.pathname + window.location.search) }, [])
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('Confirme seu endereço para acessar sua conta.')
  async function confirm() {
    setState('loading')
    try {
      const result = await http<{ message: string }>('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) })
      setMessage(result.message); setState('success')
    } catch (error) { setMessage(error instanceof ApiError ? error.message : 'Não foi possível confirmar seu e-mail.'); setState('error') }
  }
  return <main className="auth-scene"><header className="auth-header"><Link to="/" className="auth-logo"><Activity/>SnorksLife</Link></header><div className="auth-verification-layout"><section className="auth-form"><div className="auth-form-mark"><Activity/></div><h1>Confirme seu e-mail</h1><p className={state === 'error' ? 'auth-error' : 'auth-form-description'} role="status">{message}</p>{(state === 'idle' || state === 'loading') && <button className="auth-submit" onClick={confirm} disabled={!token || state === 'loading'}>{state === 'loading' ? 'Confirmando...' : 'Confirmar e-mail'}</button>}<Link to="/login" className="auth-recover">{state === 'success' ? 'Entrar na minha conta' : 'Voltar ao login'}</Link></section></div></main>
}
