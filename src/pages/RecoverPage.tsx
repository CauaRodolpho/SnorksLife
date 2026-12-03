import { useState } from 'react'
import { Link } from 'react-router'
import { http } from '@/services/http'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PublicFooter } from '@/components/layout/PublicFooter'

export function RecoverPage() {
  const [form, setForm] = useState({ email: '', code: '', newPassword: '', confirm: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError('')
    if (form.newPassword !== form.confirm) { setError('As senhas precisam ser iguais.'); return }
    setBusy(true)
    try { await http<void>('/auth/recover', { method: 'POST', body: JSON.stringify({ email: form.email, code: form.code, newPassword: form.newPassword }) }); setDone(true); setForm({ email: '', code: '', newPassword: '', confirm: '' }) }
    catch(e) { setError(e instanceof Error ? e.message : 'Não foi possível recuperar o acesso.') }
    finally { setBusy(false) }
  }
  return <main className="min-h-screen bg-app-bg px-4 py-10 text-app-text"><div className="mx-auto max-w-lg rounded-2xl border border-app-border bg-surface p-6"><Link to="/" className="text-sm font-semibold text-app-primary">LifeTracker · Beta gratuito</Link><h1 className="mt-5 text-2xl font-bold">Recuperar acesso</h1>
    {done ? <div role="status"><p className="mt-4 text-sm leading-6">Senha redefinida. As sessões anteriores foram invalidadas e o código foi consumido. Entre com sua nova senha e gere outro código no Perfil.</p><Link to="/login" className="mt-4 inline-flex min-h-11 items-center font-semibold text-app-primary">Ir para o login →</Link></div> : <><p className="mt-3 text-sm leading-6 text-app-muted">Use o código que você gerou e guardou em Perfil → Proteja seu acesso. O suporte nunca pede esse código ou sua senha.</p><form onSubmit={submit} className="mt-5 space-y-4"><Input label="E-mail da conta" type="email" autoComplete="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/><Input label="Código de recuperação" autoComplete="off" spellCheck={false} required minLength={40} maxLength={100} value={form.code} onChange={e => setForm({ ...form, code: e.target.value })}/><Input label="Nova senha (8 a 72 caracteres)" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })}/><Input label="Confirme a nova senha" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })}/>{error && <p role="alert" className="text-sm text-app-danger">{error}</p>}<Button type="submit" disabled={busy}>{busy ? 'Verificando...' : 'Redefinir senha'}</Button></form><p className="mt-5 text-sm leading-6 text-app-muted">Sem um código guardado e sem acesso à conta, não podemos garantir recuperação. <Link to="/help" className="font-semibold text-app-primary">Consulte o suporte</Link> para orientação, sem compartilhar segredos.</p></>}
  </div><PublicFooter/></main>
}
