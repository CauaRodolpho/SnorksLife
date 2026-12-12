import { PublicFooter } from '@/components/layout/PublicFooter'
import { useEffect, useState } from 'react'
import { Activity, ArrowRight, LoaderCircle } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { login, register } from '@/features/auth/auth.service'
import { ApiError, http } from '@/services/http'
import { useAuthStore } from '@/store/auth.store'

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login'
  const navigate = useNavigate()
  const location = useLocation()
  const { status, setUser } = useAuthStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [providers, setProviders] = useState({ google: false, github: false })
  useEffect(() => {
    let active = true
    http<{ google: boolean; github: boolean }>('/auth/providers').then(value => { if (active) setProviders(value) }).catch(() => {})
    return () => { active = false }
  }, [])
  const oauthError = new URLSearchParams(location.search).get('oauth_error')
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api'

  if (status === 'authenticated') return <Navigate to="/dashboard" replace />

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = isLogin
        ? await login({ email, password })
        : await register({ name, email, password })
      setUser(response.user)
      const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'
      navigate(from, { replace: true })
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : 'Não foi possível concluir a solicitação.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-app-bg px-4 py-10 text-app-text">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl border border-app-border bg-surface p-6 shadow-2xl shadow-black/10 sm:p-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-2xl bg-app-primary text-white"><Activity size={22} /></div>
          <div><p className="font-bold">SnorksLife</p><p className="text-xs text-app-muted">Seu painel pessoal</p></div>
        </div>

        <h1 className="text-2xl font-bold">{isLogin ? 'Bem-vindo de volta' : 'Crie sua conta'}</h1>
        <p className="mt-2 text-sm text-app-muted">{isLogin ? 'Entre para acessar seus dados reais.' : 'Sua conta começa vazia e só recebe aquilo que você cadastrar.'}</p>
        {oauthError && <p role="alert" className="mt-4 text-sm text-red-500">{oauthError === 'account_exists' ? 'Já existe uma conta com esse e-mail. Entre pelo método original; contas não são vinculadas automaticamente.' : 'Não foi possível confirmar o acesso. Tente novamente.'}</p>}
        {(providers.google || providers.github) && <div className="mt-5 grid gap-3">
          {(['google', 'github'] as const).filter(provider => providers[provider]).map(provider => <a key={provider} href={`${apiUrl}/auth/oauth/${provider}`} className="flex min-h-11 items-center justify-center rounded-xl border border-app-border px-4 py-3 text-sm font-semibold">Continuar com {provider === 'google' ? 'Google' : 'GitHub'}</a>)}
          <p className="text-center text-xs text-app-muted">ou use seu e-mail e senha</p>
        </div>}

        <div className="mt-6 space-y-4">
          {!isLogin && (
            <label className="block text-sm font-medium">Nome
              <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name" className="mt-2 w-full rounded-xl border border-app-border bg-surface-muted px-4 py-3 outline-none transition focus:border-app-primary" placeholder="Seu nome" />
            </label>
          )}
          <label className="block text-sm font-medium">E-mail
            <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" autoComplete="email" className="mt-2 w-full rounded-xl border border-app-border bg-surface-muted px-4 py-3 outline-none transition focus:border-app-primary" placeholder="voce@email.com" />
          </label>
          <label className="block text-sm font-medium">Senha
            <input value={password} onChange={(e) => setPassword(e.target.value)} required minLength={isLogin ? 1 : 8} type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} className="mt-2 w-full rounded-xl border border-app-border bg-surface-muted px-4 py-3 outline-none transition focus:border-app-primary" placeholder="••••••••" />
          </label>

          {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</div>}

          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-app-primary px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? <LoaderCircle className="animate-spin" size={18} /> : <ArrowRight size={18} />}
            {loading ? 'Processando...' : isLogin ? 'Entrar' : 'Criar conta'}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-app-muted">
          {isLogin ? 'Ainda não possui conta? ' : 'Já possui conta? '}
          <Link className="font-semibold text-app-primary hover:underline" to={isLogin ? '/register' : '/login'}>{isLogin ? 'Criar conta' : 'Entrar'}</Link>
        </p>
        {isLogin && <Link to="/recover" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-app-primary">Esqueci minha senha</Link>}
        {!isLogin && <p className="mt-4 text-xs leading-5 text-app-muted">Antes de cadastrar, leia as <Link className="underline" to="/terms">condições do beta</Link> e o <Link className="underline" to="/privacy">aviso de privacidade</Link>. Evite registrar informações que você não quer armazenar neste serviço.</p>}
      </form>
      <PublicFooter/>
    </main>
  )
}
