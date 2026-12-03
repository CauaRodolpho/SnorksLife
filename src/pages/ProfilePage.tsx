import { RecoveryCodeCard } from '@/features/auth/RecoveryCodeCard'
import { useEffect, useState } from 'react'
import { CalendarDays, Download, FileSpreadsheet, KeyRound, Mail, Save, ShieldCheck, Trash2, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { changePassword, getProfile, updateProfile } from '@/features/account/account.service'
import type { Profile } from '@/features/account/account.types'
import { useAuthStore } from '@/store/auth.store'
import { deleteAccount, exportAllData, exportModuleCsv } from '@/features/privacy/privacy.service'
import { useNavigate } from 'react-router'

function initials(name: string) { return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'LT' }

export function ProfilePage() {
  const navigate = useNavigate()
  const setUser = useAuthStore((s) => s.setUser)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [form, setForm] = useState({ name: '', email: '' })
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState(false)
  const [csvModule, setCsvModule] = useState('finance')
  const [deleteForm, setDeleteForm] = useState({ password: '', confirmation: '' })
  const [deleting, setDeleting] = useState(false)

  useEffect(() => { void getProfile().then(({ user }) => { setProfile(user); setForm({ name: user.name, email: user.email }) }).catch((e: Error) => setError(e.message)).finally(() => setLoading(false)) }, [])

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError(''); setMessage('')
    try {
      const { user } = await updateProfile(form)
      setProfile(user); setUser({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }); setMessage('Perfil atualizado com sucesso.')
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar.') } finally { setSaving(false) }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault(); setError(''); setMessage('')
    if (password.newPassword !== password.confirmPassword) { setError('A confirmação da nova senha não confere.'); return }
    setSaving(true)
    try { await changePassword({ currentPassword: password.currentPassword, newPassword: password.newPassword }); setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' }); setMessage('Senha alterada com sucesso.') }
    catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível alterar a senha.') } finally { setSaving(false) }
  }

  async function downloadFullExport() {
    setExporting(true); setError(''); setMessage('')
    try { await exportAllData(); setMessage('Exportação completa gerada.') }
    catch(e){ setError(e instanceof Error?e.message:'Não foi possível exportar.') } finally { setExporting(false) }
  }

  async function downloadCsv() {
    setExporting(true); setError(''); setMessage('')
    try { await exportModuleCsv(csvModule); setMessage('Arquivo CSV gerado.') }
    catch(e){ setError(e instanceof Error?e.message:'Não foi possível exportar.') } finally { setExporting(false) }
  }

  async function removeAccount(e: React.FormEvent) {
    e.preventDefault(); setError(''); setMessage('')
    if (deleteForm.confirmation !== 'EXCLUIR') { setError('Digite EXCLUIR exatamente para confirmar.'); return }
    setDeleting(true)
    try {
      await deleteAccount({ password: deleteForm.password, confirmation: 'EXCLUIR' })
      setUser(null)
      navigate('/register', { replace: true })
    } catch(e){ setError(e instanceof Error?e.message:'Não foi possível excluir a conta.') } finally { setDeleting(false) }
  }

  if (loading) return <div className="py-16 text-center text-app-muted">Carregando perfil...</div>

  return <div className="mx-auto grid max-w-5xl gap-6">
    <div><p className="text-sm font-semibold text-app-primary">Sua conta</p><h1 className="mt-1 text-2xl font-bold text-app-text sm:text-3xl">Perfil</h1><p className="mt-2 text-sm text-app-muted">Gerencie seus dados pessoais e a segurança da conta.</p></div>
    {(message || error) && <div className={`rounded-xl border px-4 py-3 text-sm ${error ? 'border-app-danger/30 bg-app-danger/10 text-app-danger' : 'border-app-success/30 bg-app-success/10 text-app-success'}`}>{error || message}</div>}
    <RecoveryCodeCard />
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-5 border-b border-app-border p-5 sm:flex-row sm:items-center">
        <div className="grid size-20 place-items-center rounded-3xl bg-app-primary-soft text-2xl font-bold text-app-primary">{initials(profile?.name ?? '')}</div>
        <div className="min-w-0"><h2 className="text-xl font-bold text-app-text">{profile?.name}</h2><p className="mt-1 flex items-center gap-2 text-sm text-app-muted"><Mail size={15}/>{profile?.email}</p>{profile?.createdAt && <p className="mt-2 flex items-center gap-2 text-xs text-app-muted"><CalendarDays size={14}/>Conta criada em {new Date(profile.createdAt).toLocaleDateString('pt-BR')}</p>}</div>
      </div>
      <form onSubmit={saveProfile} className="grid gap-4 p-5 sm:grid-cols-2">
        <Input label="Nome" value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} required />
        <Input label="E-mail" type="email" value={form.email} onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))} required />
        <div className="sm:col-span-2 flex justify-end"><Button disabled={saving}><Save size={16}/>{saving ? 'Salvando...' : 'Salvar perfil'}</Button></div>
      </form>
    </Card>
    <Card>
      <div className="border-b border-app-border p-5"><div className="flex items-center gap-2"><KeyRound size={19} className="text-app-primary"/><h2 className="font-bold text-app-text">Alterar senha</h2></div><p className="mt-1 text-sm text-app-muted">Confirme sua senha atual antes de definir uma nova.</p></div>
      <form onSubmit={savePassword} className="grid gap-4 p-5 sm:grid-cols-2">
        <Input label="Senha atual" type="password" value={password.currentPassword} onChange={(e) => setPassword((v) => ({ ...v, currentPassword: e.target.value }))} required />
        <div className="hidden sm:block" />
        <Input label="Nova senha" type="password" minLength={8} value={password.newPassword} onChange={(e) => setPassword((v) => ({ ...v, newPassword: e.target.value }))} required />
        <Input label="Confirmar nova senha" type="password" minLength={8} value={password.confirmPassword} onChange={(e) => setPassword((v) => ({ ...v, confirmPassword: e.target.value }))} required />
        <div className="sm:col-span-2 flex justify-end"><Button disabled={saving}><UserRound size={16}/>Atualizar senha</Button></div>
      </form>
    </Card>
    <Card>
      <div className="border-b border-app-border p-5"><div className="flex items-center gap-2"><ShieldCheck size={19} className="text-app-primary"/><h2 className="font-bold text-app-text">Privacidade e portabilidade</h2></div><p className="mt-1 text-sm text-app-muted">Baixe uma cópia dos dados que você cadastrou no LifeTracker.</p></div>
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="rounded-xl border border-app-border p-4"><Download className="text-app-primary" size={20}/><h3 className="mt-3 font-semibold text-app-text">Exportação completa</h3><p className="mt-1 text-sm text-app-muted">JSON com conta, preferências, finanças, treinos, nutrição, hábitos, tarefas, metas, agenda e notificações.</p><button onClick={downloadFullExport} disabled={exporting} className="mt-4 rounded-xl bg-app-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{exporting?'Preparando...':'Baixar meus dados'}</button></div>
        <div className="rounded-xl border border-app-border p-4"><FileSpreadsheet className="text-app-primary" size={20}/><h3 className="mt-3 font-semibold text-app-text">Exportação CSV</h3><p className="mt-1 text-sm text-app-muted">Exporte uma área para abrir em Excel, Google Sheets ou outra planilha.</p><div className="mt-4 flex flex-col gap-2 sm:flex-row"><select value={csvModule} onChange={(e)=>setCsvModule(e.target.value)} className="rounded-xl border border-app-border bg-surface px-3 py-2 text-sm text-app-text"><option value="finance">Financeiro</option><option value="workouts">Treinos</option><option value="nutrition">Nutrição</option><option value="habits">Hábitos</option><option value="tasks">Tarefas</option><option value="goals">Metas</option><option value="calendar">Calendário</option></select><button onClick={downloadCsv} disabled={exporting} className="rounded-xl border border-app-border px-4 py-2 text-sm font-semibold text-app-text disabled:opacity-50">Baixar CSV</button></div></div>
      </div>
    </Card>
    <Card className="border-app-danger/30">
      <div className="border-b border-app-danger/20 p-5"><div className="flex items-center gap-2"><Trash2 size={19} className="text-app-danger"/><h2 className="font-bold text-app-danger">Excluir conta definitivamente</h2></div><p className="mt-1 text-sm text-app-muted">A exclusão remove a conta e os dados relacionados do banco ativo. Esta ação não pode ser desfeita pela interface.</p></div>
      <form onSubmit={removeAccount} className="grid gap-4 p-5 sm:grid-cols-2">
        <Input label="Senha atual" type="password" value={deleteForm.password} onChange={(e)=>setDeleteForm(v=>({...v,password:e.target.value}))} required />
        <Input label='Digite "EXCLUIR"' value={deleteForm.confirmation} onChange={(e)=>setDeleteForm(v=>({...v,confirmation:e.target.value}))} required />
        <div className="sm:col-span-2 flex justify-end"><button disabled={deleting || deleteForm.confirmation!=='EXCLUIR'} className="rounded-xl bg-app-danger px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">{deleting?'Excluindo...':'Excluir minha conta'}</button></div>
      </form>
    </Card>
  </div>
}
