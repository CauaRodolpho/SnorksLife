import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Activity, ArrowRight, CircleCheck, LoaderCircle, MailCheck, ShieldCheck, TriangleAlert } from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { firebaseConfirmAction, firebaseErrorMessage } from '@/features/auth/firebase-auth'
import './AuthPage.css'

export function FirebaseActionPage() {
  const [parameters] = useState(() => new URLSearchParams(window.location.search))
  const code = parameters.get('oobCode') ?? undefined
  const invalidMode = parameters.has('mode') && parameters.get('mode') !== 'verifyEmail'
  const [state, setState] = useState<'ready' | 'loading' | 'success' | 'login' | 'error'>(invalidMode ? 'error' : 'ready')
  const [message, setMessage] = useState(invalidMode ? 'Este link não é de confirmação de e-mail. Volte ao login para solicitar o link correto.' : '')
  const busy = useRef(false)
  const setUser = useAuthStore(store => store.setUser)
  const navigate = useNavigate()
  const [hasSession, setHasSession] = useState(false)
  useEffect(() => {
    // Keep the one-time code out of history, referrers and the visible address bar.
    window.history.replaceState(null, '', window.location.pathname)
  }, [])

  async function confirm() {
    if (busy.current) return
    busy.current = true; setState('loading'); setMessage('')
    try {
      const result = await firebaseConfirmAction(code)
      if ('user' in result) {
        setUser(result.user); setHasSession(true); setState('success')
      } else { setState('success'); setMessage('Seu endereço foi confirmado. Entre com seu e-mail e senha para abrir seu painel neste navegador.') }
    } catch (error) {
      if (!code) { setState('login'); setMessage('Se você já confirmou seu e-mail na página anterior, entre com sua senha para continuar. Se ainda não confirmou, abra o link recebido na sua caixa de entrada.') }
      else { setState('error'); setMessage(firebaseErrorMessage(error)) }
    } finally { busy.current = false }
  }

  const success = state === 'success'
  return <main className="auth-scene auth-confirmation-scene">
    <header className="auth-header"><Link to="/" className="auth-logo"><span><Activity size={23}/></span>SnorksLife</Link><Link to="/help" className="auth-help">Precisa de ajuda? <ArrowRight size={14}/></Link></header>
    <div className="auth-verification-layout">
      <section className="auth-form auth-confirmation-card" aria-busy={state === 'loading'}>
        <div className={`auth-confirmation-icon${success ? ' is-success' : ''}`} aria-hidden="true">{state === 'loading' ? <LoaderCircle className="animate-spin"/> : success ? <CircleCheck/> : state === 'error' ? <TriangleAlert/> : <MailCheck/>}</div>
        <p className="auth-confirmation-eyebrow">SEU PRIMEIRO PASSO NO SNORKSLIFE</p>
        <h1>{success ? 'E-mail confirmado.' : state === 'error' ? 'Vamos conferir esse link.' : state === 'login' ? 'Continue no seu espaço.' : 'Sua rotina começa aqui.'}</h1>
        <p className="auth-confirmation-slogan">Sua rotina, com mais clareza.</p>
        <p className="auth-confirmation-description">Um espaço para organizar tarefas, criar hábitos e acompanhar seus objetivos. Pequenos passos, todos os dias, no seu ritmo.</p>
        <div className="auth-confirmation-status" role="status" aria-live="polite">{message || (success ? 'Tudo pronto para continuar. Seu painel começa com aquilo que faz sentido para você.' : state === 'loading' ? 'Conferindo seu e-mail com segurança...' : 'Confirme seu endereço para concluir o cadastro e começar a organizar sua rotina.')}</div>
        {success ? hasSession ? <button className="auth-submit" onClick={() => navigate('/dashboard', { replace: true })}>Abrir meu painel <ArrowRight size={18}/></button> : <Link className="auth-submit" to="/login">Entrar na minha conta <ArrowRight size={18}/></Link> : state === 'ready' || state === 'loading' ? <button className="auth-submit" onClick={confirm} disabled={state === 'loading'}>{state === 'loading' ? 'Confirmando...' : code ? 'Confirmar meu e-mail' : 'Continuar para minha conta'}<ArrowRight size={18}/></button> : <Link className="auth-submit" to="/login">Voltar ao login <ArrowRight size={18}/></Link>}
        <p className="auth-confirmation-security"><ShieldCheck size={16} aria-hidden="true"/>A confirmação verifica seu endereço. Nunca pedimos sua senha por e-mail.</p>
        <Link className="auth-recover" to="/help">Preciso de ajuda com a confirmação</Link>
      </section>
    </div>
    <footer className="auth-footer"><nav aria-label="Informações do serviço"><Link to="/privacy">Privacidade</Link><Link to="/terms">Termos</Link><Link to="/help">Ajuda</Link></nav></footer>
  </main>
}
