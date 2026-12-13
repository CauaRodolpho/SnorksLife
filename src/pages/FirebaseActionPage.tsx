import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Activity } from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { firebaseConfirmAction, firebaseErrorMessage } from '@/features/auth/firebase-auth'
import './AuthPage.css'

export function FirebaseActionPage() {
  const started = useRef(false)
  const [parameters] = useState(() => new URLSearchParams(window.location.search))
  const [message, setMessage] = useState('Validando sua confirmação...')
  const setUser = useAuthStore(state => state.setUser), navigate = useNavigate()
  useEffect(() => {
    if (started.current) return
    started.current = true
    window.history.replaceState(null, '', window.location.pathname)
    const mode = parameters.get('mode')
    if (mode && mode !== 'verifyEmail') { setMessage('Este link não é de confirmação de e-mail. Use a opção de recuperação na tela de login.'); return }
    void firebaseConfirmAction(parameters.get('oobCode') ?? undefined).then(result => { setUser(result.user); navigate('/dashboard', { replace: true }) }).catch(error => setMessage(firebaseErrorMessage(error)))
  }, [navigate, parameters, setUser])
  return <main className="auth-scene"><header className="auth-header"><Link to="/" className="auth-logo"><Activity/>SnorksLife</Link></header><div className="auth-verification-layout"><section className="auth-form"><h1>Confirmação da conta</h1><p role="status" className="auth-form-description">{message}</p><Link to="/login" className="auth-recover">Ir para o login</Link></section></div></main>
}
