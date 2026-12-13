import { useState } from 'react'
import { Link } from 'react-router'
import { Mail } from 'lucide-react'
import { firebaseErrorMessage, firebaseRecover } from '@/features/auth/firebase-auth'
import './AuthPage.css'

export function FirebaseRecoverPage() {
  const [email, setEmail] = useState(''), [busy,setBusy] = useState(false), [message,setMessage] = useState('')
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('')
    try { await firebaseRecover(email); setMessage('Se houver uma conta com este e-mail, confira o link para redefinir a senha e também o spam.') }
    catch(error) { setMessage(firebaseErrorMessage(error)) }
    finally { setBusy(false) }
  }
  return <main className="auth-scene"><div className="auth-verification-layout"><form className="auth-form" onSubmit={submit}><div className="auth-form-mark"><Mail/></div><h1>Recuperar acesso</h1><p className="auth-form-description">Enviaremos as instruções de redefinição para seu e-mail.</p><label className="auth-label auth-code-fields">E-mail<div className="auth-input-wrap"><input type="email" autoComplete="email" required maxLength={254} value={email} onChange={event=>setEmail(event.target.value)} placeholder="voce@email.com"/></div></label>{message&&<p className="auth-notice" role="status">{message}</p>}<button className="auth-submit" disabled={busy}>{busy?'Enviando...':'Enviar instruções'}</button><Link className="auth-recover" to="/login">Voltar ao login</Link></form></div></main>
}
