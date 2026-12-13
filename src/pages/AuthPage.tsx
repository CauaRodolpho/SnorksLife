import './AuthPage.css'
import { useEffect, useState } from 'react'
import { Activity, ArrowRight, Eye, EyeOff, Github, LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { getCurrentUser, login, logout, register } from '@/features/auth/auth.service'
import { ApiError, http } from '@/services/http'
import { useAuthStore } from '@/store/auth.store'
import { firebaseConfigured, firebaseErrorMessage, firebaseGoogle, firebaseLogin, firebaseProjectId, firebaseRegister, firebaseResend } from '@/features/auth/firebase-auth'

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login'
  const navigate = useNavigate()
  const location = useLocation()
  const { status, user, setUser } = useAuthStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [verificationPending, setVerificationPending] = useState(false)
  const [loading, setLoading] = useState(false)
  const [providers, setProviders] = useState({ google: false, github: false, emailVerification: false, emailCode: false, firebase: false, firebaseProjectId: null as string | null })
  useEffect(() => {
    let active = true
    http<{ google: boolean; github: boolean; emailVerification: boolean; emailCode: boolean; firebase: boolean; firebaseProjectId: string | null }>('/auth/providers').then(value => { if (active) setProviders(value) }).catch(() => {})
    return () => { active = false }
  }, [])
  const oauthError = new URLSearchParams(location.search).get('oauth_error')
  const rawReference = new URLSearchParams(location.search).get('reference')
  const oauthReference = rawReference && /^[0-9a-f-]{36}$/i.test(rawReference) ? rawReference : null
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api'

  const returningUser = status === 'authenticated' ? user : null
  const firebaseAvailable = providers.firebase && firebaseConfigured && providers.firebaseProjectId === firebaseProjectId
  const [legacyPassword, setLegacyPassword] = useState(false)
  const useFirebase = firebaseAvailable && (!isLogin || !legacyPassword)
  const signupAvailable = firebaseAvailable || providers.emailVerification

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isLogin && verificationPending) { await resendVerification(); return }
    setError('')
    setNotice('')
    setLoading(true)

    try {
      const response = isLogin
        ? await login({ email, password })
        : await register({ name, email, password })
      if ('verificationRequired' in response) {
        setVerificationPending(true)
        setNotice(response.message)
        return
      }
      setUser(response.user)
      const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'
      if (!isLogin) navigate(from, { replace: true })
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : useFirebase ? firebaseErrorMessage(requestError) : 'Não foi possível concluir a solicitação.')
    } finally {
      setLoading(false)
    }
  }

  async function continueSession() {
    setLoading(true); setError('')
    try {
      const response = await getCurrentUser()
      setUser(response.user)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) setUser(null)
      setError(requestError instanceof ApiError ? requestError.message : 'Não foi possível verificar sua sessão.')
    } finally { setLoading(false) }
  }

  async function switchAccount() {
    setLoading(true); setError('')
    try { await logout(); setUser(null); setPassword(''); setEmail(''); navigate('/login', { replace: true }) }
    catch { setError('Não foi possível sair agora. Tente novamente.') }
    finally { setLoading(false) }
  }

  async function googleAccess() {
    if (!firebaseAvailable) { window.location.assign(`${apiUrl}/auth/oauth/google`); return }
    setLoading(true); setError(''); setNotice('')
    try { const result = await firebaseGoogle(); setUser(result.user) }
    catch (error) { setError(error instanceof ApiError ? error.message : firebaseErrorMessage(error)) }
    finally { setLoading(false) }
  }

  async function resendVerification() {
    if (!email || !password) { setError('Informe seu e-mail e senha para solicitar a confirmação.'); return }
    setLoading(true); setError(''); setNotice('')
    try {
      if (useFirebase) { await firebaseResend(email, password); setNotice('Se houver confirmação pendente, confira o novo link no seu e-mail.'); return }
      const result = await http<{ message: string }>('/auth/request-verification', { method: 'POST', body: JSON.stringify({ email, password }) })
      setNotice(result.message)
    } catch (requestError) { setError(requestError instanceof ApiError ? requestError.message : firebaseErrorMessage(requestError)) }
    finally { setLoading(false) }
  }

  return (
    <main className="auth-scene">
<div className="auth-wave" aria-hidden="true"><svg viewBox="0 0 1440 700" preserveAspectRatio="none"><defs><linearGradient id="auth-ribbon"><stop stopColor="#b8c5ff" stopOpacity="0.1"/><stop offset=".5" stopColor="#8b7cf8" stopOpacity=".8"/><stop offset="1" stopColor="#67d9f2" stopOpacity=".3"/></linearGradient></defs><path d="M-100 560 C300 740 460 100 900 320 S1300 520 1540 250 L1540 700 L-100 700Z" fill="url(#auth-ribbon)"/><path d="M-100 560 C300 740 460 100 900 320 S1300 520 1540 250" fill="none" stroke="white" strokeOpacity=".65" strokeWidth="2"/></svg></div>
<header className="auth-header"><Link to="/" className="auth-logo"><span><Activity size={23}/></span>SnorksLife</Link><Link to="/help" className="auth-help" aria-label="Ajuda e suporte">Precisa de ajuda? <ArrowRight size={14}/></Link></header>
<div className="auth-layout"><section className="auth-intro" aria-label="Sobre o SnorksLife"><p className="auth-eyebrow">SEU PAINEL PESSOAL</p><h2>Snorks<span>Life</span></h2><h3>Sua rotina, com mais clareza.</h3><p>Organize tarefas, crie hábitos e acompanhe seus objetivos<br/>em um só lugar. Pequenos passos, todos os dias.</p><div className="auth-note"><Activity size={17}/><span>Pequenos passos. Uma vida com mais equilíbrio.</span></div></section>
      <form onSubmit={returningUser ? event => { event.preventDefault(); void continueSession() } : handleSubmit} className="auth-form" aria-busy={loading}>
        {returningUser ? <div className="auth-welcome">
          <div className="auth-welcome-avatar" aria-hidden="true">{returningUser.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || <UserRound/>}</div>
          <p className="auth-form-eyebrow">SEU ESPAÇO, DO SEU JEITO</p>
          <h1>Bem-vindo de volta,<br/>{returningUser.name.split(' ')[0]}.</h1>
          <p className="auth-form-description">Tudo pronto para continuar de onde parou.</p>
          <p className="auth-welcome-account">{returningUser.email}</p>
          {error && <p role="alert" className="auth-error">{error}</p>}
          <button className="auth-submit" disabled={loading}>{loading ? <LoaderCircle className="animate-spin" size={18}/> : <ArrowRight size={18}/>}Continuar para meu painel</button>
          <button type="button" className="auth-recover" disabled={loading} onClick={switchAccount}>Usar outra conta</button>
        </div> : <>
        <div className="auth-form-mark" aria-hidden="true"><Activity size={30}/></div>
        <h1 className="text-2xl font-bold">{isLogin ? 'Bem-vindo de volta' : 'Comece do seu jeito.'}</h1>
        <p className="auth-form-description">{isLogin ? 'Entre para continuar de onde parou.' : 'Sua conta começa vazia e só recebe aquilo que você cadastrar.'}</p>
<nav className="auth-tabs" aria-label="Acesso à conta"><Link to="/login" aria-current={isLogin ? 'page' : undefined}>Entrar</Link><Link to="/register" aria-current={!isLogin ? 'page' : undefined}>Criar conta</Link></nav>
        {oauthError && <p role="alert" className="auth-error">{oauthError === 'account_exists' ? 'Já existe uma conta com esse e-mail. Entre pelo método original; contas não são vinculadas automaticamente.' : 'Não foi possível confirmar o acesso. Tente novamente.'}</p>}
        {<div className="auth-provider-list">
          {(['google', 'github'] as const).map(provider => <button key={provider} type="button" disabled={!(providers[provider] || (provider === 'google' && firebaseAvailable)) || loading} onClick={() => provider === 'google' ? void googleAccess() : window.location.assign(`${apiUrl}/auth/oauth/${provider}`)} className="auth-provider">{provider === 'github' ? <Github size={18} aria-hidden="true"/> : <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z"/><path fill="#34a853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.58-4.12H3.08v2.59A10 10 0 0 0 12 22Z"/><path fill="#fbbc05" d="M6.42 13.92a6 6 0 0 1 0-3.84V7.49H3.08a10 10 0 0 0 0 9.02l3.34-2.59Z"/><path fill="#ea4335" d="M12 5.96c1.47 0 2.79.5 3.82 1.49l2.86-2.86A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.92 5.49l3.34 2.59C7.2 7.72 9.4 5.96 12 5.96Z"/></svg>}Continuar com {provider === 'google' ? 'Google' : 'GitHub'}</button>)}
          <p className="auth-provider-caption">{!providers.google && !providers.github && !firebaseAvailable ? 'Login social temporariamente indisponível. Use seu e-mail e senha.' : 'ou use seu e-mail e senha'}</p>
        </div>}

        {!isLogin && !signupAvailable && <p role="status" className="auth-notice">O cadastro por e-mail aguarda a ativação do envio de confirmação. Use um provedor disponível ou tente mais tarde.</p>}
        <div className="auth-fields">
          {!isLogin && (
            <label className="auth-label">Nome
              <div className="auth-input-wrap"><UserRound size={18} aria-hidden="true"/><input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name"  placeholder="Seu nome" maxLength={80}/></div>
            </label>
          )}
          <label className="auth-label">E-mail
            <div className="auth-input-wrap"><Mail size={18} aria-hidden="true"/><input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" autoComplete="email"  placeholder="voce@email.com" maxLength={254}/></div>
          </label>
          <label className="auth-label">Senha
            <div className="auth-input-wrap"><LockKeyhole size={18} aria-hidden="true"/><input value={password} onChange={(e) => setPassword(e.target.value)} required minLength={isLogin ? 1 : 8} type={showPassword ? 'text' : 'password'} autoComplete={isLogin ? 'current-password' : 'new-password'}  placeholder="Sua senha"/><button type="button" className="auth-reveal" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
          </label>

          {error && <div role="alert" className="auth-error">{error}</div>}
          {notice && <p role="status" className="auth-notice">{notice}</p>}
          {oauthError && oauthReference && <p className="auth-provider-caption">Referência para o suporte: {oauthReference}</p>}

          <button disabled={loading || (!isLogin && !providers.emailVerification)} className="auth-submit">
            {loading ? <LoaderCircle className="animate-spin" size={18} /> : <ArrowRight size={18} />}
            {loading ? 'Processando...' : isLogin ? 'Entrar' : verificationPending ? 'Reenviar link de confirmação' : 'Criar conta e confirmar e-mail'}
          </button>
        </div>

        <p className="auth-legal">
          {isLogin ? 'Ainda não possui conta? ' : 'Já possui conta? '}
          <Link className="auth-inline-link" to={isLogin ? '/register' : '/login'}>{isLogin ? 'Criar conta' : 'Entrar'}</Link>
        </p>
        {isLogin && <Link to={useFirebase ? '/recover/firebase' : '/recover'} className="auth-recover">Esqueci minha senha</Link>}
        {isLogin && providers.emailCode && <Link to="/login/code" className="auth-provider auth-email-code-link"><Mail size={18}/>Entrar com código por e-mail</Link>}
        {isLogin && (providers.emailVerification || firebaseAvailable) && <button type="button" disabled={loading} onClick={resendVerification} className="auth-recover">Enviar link de confirmação</button>}
        {isLogin && firebaseAvailable && <button type="button" className="auth-recover" disabled={loading} onClick={() => { setLegacyPassword(value => !value); setError(''); setNotice('') }}>{legacyPassword ? 'Usar o novo acesso por e-mail' : 'Tenho uma conta antiga com senha'}</button>}
        {!isLogin && <p className="auth-legal">Antes de cadastrar, leia as <Link className="underline" to="/terms">condições do beta</Link> e o <Link className="underline" to="/privacy">aviso de privacidade</Link>. Evite registrar informações que você não quer armazenar neste serviço.</p>}
        </>}
      </form>
      </div><footer className="auth-footer"><span>SnorksLife · Beta gratuito em evolução</span><nav aria-label="Informações do serviço"><Link to="/privacy">Privacidade</Link><Link to="/terms">Termos</Link><Link to="/help">Ajuda</Link></nav></footer>
    </main>
  )
}
