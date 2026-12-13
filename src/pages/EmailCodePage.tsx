import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Activity, ArrowRight, LoaderCircle, Mail } from 'lucide-react'
import { ApiError, http } from '@/services/http'
import type { AuthResponse } from '@/features/auth/auth.types'
import { useAuthStore } from '@/store/auth.store'
import './AuthPage.css'

export function EmailCodePage() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [resendAt, setResendAt] = useState(0)
  const setUser = useAuthStore(state => state.setUser)
  const navigate = useNavigate()
  async function requestCode() {
    if (Date.now() < resendAt) { setError('Aguarde um minuto desde o último envio.'); return }
    setLoading(true); setError(''); setNotice('')
    try {
      const result = await http<{ message: string }>('/auth/email-code/request', { method: 'POST', body: JSON.stringify({ email }) })
      setNotice(result.message); setStep('code'); setCode(''); setResendAt(Date.now() + 60000)
    } catch (error) { setError(error instanceof ApiError ? error.message : 'Não foi possível solicitar o código.') }
    finally { setLoading(false) }
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step === 'email') { await requestCode(); return }
    setLoading(true); setError('')
    try {
      const result = await http<AuthResponse>('/auth/email-code/confirm', { method: 'POST', body: JSON.stringify({ email, code }) })
      setUser(result.user); setCode(''); navigate('/login', { replace: true })
    } catch (error) { setError(error instanceof ApiError ? error.message : 'Não foi possível confirmar o código.') }
    finally { setLoading(false) }
  }
  return <main className="auth-scene"><header className="auth-header"><Link to="/" className="auth-logo"><span><Activity size={23}/></span>SnorksLife</Link></header><div className="auth-verification-layout"><form onSubmit={submit} className="auth-form" aria-busy={loading}>
    <div className="auth-form-mark" aria-hidden="true"><Mail/></div>
    <h1>{step === 'email' ? 'Entre com seu e-mail' : 'Confira sua caixa de entrada'}</h1>
    <p className="auth-form-description">{step === 'email' ? 'Use o e-mail de uma conta já cadastrada. Enviaremos um código para você entrar sem senha.' : `Digite o código de seis dígitos enviado para ${email}. Ele vale por 10 minutos.`}</p>
    <div className="auth-fields auth-code-fields">{step === 'email' ? <label className="auth-label">E-mail<div className="auth-input-wrap"><Mail size={18} aria-hidden="true"/><input type="email" required autoComplete="email" maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="voce@email.com"/></div></label> : <label className="auth-label">Código de acesso<div className="auth-input-wrap"><input className="auth-code-input" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} minLength={6} value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0,6))} placeholder="000000" autoFocus/></div></label>}</div>
    {notice && <p role="status" className="auth-notice">{notice}</p>}{error && <p role="alert" className="auth-error">{error}</p>}
    <button className="auth-submit" disabled={loading}>{loading ? <LoaderCircle size={18} className="animate-spin"/> : <ArrowRight size={18}/>} {loading ? 'Aguarde...' : step === 'email' ? 'Enviar código' : 'Confirmar e continuar'}</button>
    {step === 'code' && <><button type="button" className="auth-recover" disabled={loading} onClick={requestCode}>Reenviar código após um minuto</button><button type="button" className="auth-recover" disabled={loading} onClick={() => { setStep('email'); setCode(''); setError(''); setNotice('') }}>Usar outro e-mail</button></>}
    <Link to="/login" className="auth-recover">Voltar às opções de acesso</Link><p className="auth-legal">Ainda não tem conta? <Link to="/register">Criar conta</Link></p>
  </form></div></main>
}
