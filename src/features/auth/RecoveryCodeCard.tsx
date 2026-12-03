import { useState } from 'react'
import { http } from '@/services/http'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export function RecoveryCodeCard() {
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function generate(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setCode('')
    try { const data = await http<{ code: string }>('/account/recovery-code', { method: 'POST', body: JSON.stringify({ currentPassword: password }) }); setCode(data.code); setPassword('') }
    catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível gerar o código.') }
    finally { setBusy(false) }
  }
  return <Card className="p-5"><h2 className="font-bold">Proteja seu acesso</h2><p className="mt-2 text-sm leading-6 text-app-muted">Gere um código de recuperação e guarde em um gerenciador de senhas ou local seguro fora do app. Ele permite redefinir a senha se você esquecer. Não há envio automático por e-mail neste beta.</p>
    <form onSubmit={generate} className="mt-4 space-y-3"><Input label="Confirme sua senha atual" type="password" autoComplete="current-password" required maxLength={72} value={password} onChange={e => setPassword(e.target.value)}/><Button type="submit" disabled={busy}>{busy ? 'Gerando...' : 'Gerar código de recuperação'}</Button><p className="text-xs leading-5 text-app-muted">Gerar outro código substitui o anterior. Trocar a senha também invalida o código. Após recuperar o acesso, gere um novo.</p></form>
    {error && <p role="alert" className="mt-3 text-sm text-app-danger">{error}</p>}
    {code && <div role="status" className="mt-4 rounded-xl border border-app-primary/30 bg-app-primary-soft p-4"><p className="text-sm font-semibold">Guarde agora. O código só é mostrado nesta tela.</p><code className="mt-3 block select-all break-all rounded-lg bg-surface p-3 text-sm">{code}</code><p className="mt-2 text-xs leading-5 text-app-muted">Uso único. Quem tiver este código e seu e-mail poderá redefinir sua senha. Não envie ao suporte.</p><button onClick={() => setCode('')} className="mt-2 min-h-11 text-sm font-semibold text-app-primary">Já guardei, ocultar código</button></div>}
  </Card>
}
