import { Link } from 'react-router'
import { useEffect, useState } from 'react'
import { Bell, BellRing, Dumbbell, Flag, Languages, ListChecks, MoonStar, Salad, Save, Sparkles, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { getSettings, updateSettings } from '@/features/account/account.service'
import type { UserSettings } from '@/features/account/account.types'
import { useThemeStore } from '@/store/theme.store'
import { disablePush, enablePush, getPushStatus, sendTestPush } from '@/features/push/push.service'
import { useInstallPrompt } from '@/features/pwa/use-install-prompt'

const defaults: UserSettings = { theme: 'system', language: 'pt-BR', timezone: 'America/Sao_Paulo', notifications: true, habitReminders: true, taskReminders: true, goalReminders: true, nutritionReminders: false, workoutReminders: false, weeklySummary: true }
const supportUrl = `https://wa.me/5516996247033?text=${encodeURIComponent('Olá! Preciso de suporte com o LifeTracker.')}`

function Toggle({ checked, onChange, label, description, icon: Icon }: { checked: boolean; onChange: (v:boolean)=>void; label:string; description:string; icon: React.ComponentType<{size?:number; className?:string}> }) {
  return <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-app-border p-4 transition hover:bg-surface-muted/60"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Icon size={18}/></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-app-text">{label}</p><p className="mt-0.5 text-xs text-app-muted">{description}</p></div><input className="sr-only" type="checkbox" checked={checked} onChange={(e)=>onChange(e.target.checked)}/><span className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-app-primary' : 'bg-surface-muted border border-app-border'}`}><span className={`absolute top-1 size-4 rounded-full bg-white shadow transition ${checked ? 'left-6' : 'left-1'}`}/></span></label>
}

export function SettingsPage() {
  const { canInstall, installed, install } = useInstallPrompt()
  const [showInstallHelp, setShowInstallHelp] = useState(false)
  const [installBusy, setInstallBusy] = useState(false)
  async function installApp() {
    if (!canInstall) { setShowInstallHelp(true); return }
    setInstallBusy(true)
    try { await install() } catch { setShowInstallHelp(true) }
    finally { setInstallBusy(false) }
  }
  const [settings, setSettings] = useState<UserSettings>(defaults)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [pushEnabled, setPushEnabled] = useState(false)
  const [pushDevices, setPushDevices] = useState(0)
  const [pushBusy, setPushBusy] = useState(false)
  const setTheme = useThemeStore((s) => s.setTheme)

  useEffect(() => {
    void getSettings().then(({settings}) => { setSettings(settings); setTheme(settings.theme) }).catch((e:Error)=>setError(e.message)).finally(()=>setLoading(false))
    void getPushStatus().then((status)=>{ setPushEnabled(status.enabled); setPushDevices(status.devices) }).catch(()=>undefined)
  }, [setTheme])
  function patch<K extends keyof UserSettings>(key: K, value: UserSettings[K]) { setSettings((s)=>({ ...s, [key]: value })); if (key === 'theme') setTheme(value as UserSettings['theme']) }
  async function save() { setSaving(true); setError(''); setMessage(''); try { const {settings: saved}=await updateSettings(settings); setSettings(saved); setTheme(saved.theme); setMessage('Preferências salvas no banco.') } catch(e){ setError(e instanceof Error?e.message:'Não foi possível salvar.') } finally { setSaving(false) } }
  async function activatePush() {
    setPushBusy(true); setError(''); setMessage('')
    try { await enablePush(); const status=await getPushStatus(); setPushEnabled(status.enabled); setPushDevices(status.devices); setMessage('Web Push ativado neste dispositivo.') }
    catch(e){ setError(e instanceof Error?e.message:'Não foi possível ativar o Web Push.') } finally { setPushBusy(false) }
  }
  async function deactivatePush() {
    setPushBusy(true); setError(''); setMessage('')
    try { await disablePush(); const status=await getPushStatus(); setPushDevices(status.devices); setMessage('Web Push desativado neste dispositivo.') }
    catch(e){ setError(e instanceof Error?e.message:'Não foi possível desativar o Web Push.') } finally { setPushBusy(false) }
  }
  async function testPush() {
    setPushBusy(true); setError(''); setMessage('')
    try { const result=await sendTestPush(); setMessage(result.sent ? 'Push de teste enviado.' : 'Nenhum dispositivo inscrito recebeu o teste.') }
    catch(e){ setError(e instanceof Error?e.message:'Falha ao enviar push de teste.') } finally { setPushBusy(false) }
  }

  if (loading) return <div className="py-16 text-center text-app-muted">Carregando configurações...</div>

  return <div className="mx-auto grid max-w-5xl gap-6">
    <div><p className="text-sm font-semibold text-app-primary">Personalização</p><h1 className="mt-1 text-2xl font-bold text-app-text sm:text-3xl">Configurações</h1><p className="mt-2 text-sm text-app-muted">Suas preferências ficam vinculadas à conta e persistidas no banco.</p></div>
    {(message||error)&&<div className={`rounded-xl border px-4 py-3 text-sm ${error?'border-app-danger/30 bg-app-danger/10 text-app-danger':'border-app-success/30 bg-app-success/10 text-app-success'}`}>{error||message}</div>}
    <Card className="p-5"><h2 className="font-bold text-app-text">Precisa de ajuda para começar?</h2><p className="mt-2 text-sm text-app-muted">Conheça as áreas e experimente sugestões que você pode editar antes de salvar.</p><Link to="/guide" className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-app-primary px-4 text-sm font-semibold text-white">Conhecer o app</Link></Card>
    <Card className="p-5">
      <div className="flex items-center gap-2"><MessageCircle size={20} className="shrink-0 text-app-primary" aria-hidden="true"/><h2 className="font-bold text-app-text">Suporte</h2></div>
      <p className="mt-2 text-sm leading-6 text-app-muted">Encontrou um problema, tem uma dúvida ou quer sugerir uma melhoria? Fale com o responsável pelo LifeTracker.</p>
      <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-app-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"><MessageCircle size={18} className="shrink-0" aria-hidden="true"/>Falar com o suporte no WhatsApp<span className="sr-only"> (abre em outra aba)</span></a>
      <p className="mt-3 text-xs leading-5 text-app-muted">WhatsApp: (16) 99624-7033. Você revisa e envia a mensagem pelo WhatsApp.</p>
    </Card>
    <Card>
      <div className="p-5">
        <h2 className="font-bold text-app-text">Instalar LifeTracker</h2>
        {installed ? <p className="mt-2 text-sm text-app-muted">Você está usando o LifeTracker no modo aplicativo.</p> : <>
          <p className="mt-2 text-sm text-app-muted">Adicione à tela inicial para abrir em uma janela própria. O acesso aos seus dados precisa de internet.</p>
          <Button className="mt-4 min-h-11" disabled={installBusy} onClick={() => void installApp()}>{installBusy ? 'Abrindo instalação...' : 'Instalar aplicativo'}</Button>
          {showInstallHelp && <div role="status" className="mt-3 space-y-2 text-sm text-app-muted"><p>A confirmação automática ainda não está disponível neste navegador. Você pode instalar pelo menu:</p><p><strong>Android / Brave ou Chrome:</strong> abra o menu ⋮ e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.</p><p><strong>iPhone / Safari:</strong> toque em Compartilhar → Adicionar à Tela de Início → Adicionar.</p><p><strong>Computador:</strong> procure o ícone de instalação na barra de endereço do Chrome ou Edge. Se estiver em um navegador integrado, abra o site no navegador do dispositivo.</p></div>}
        </>}
      </div>
    </Card>
    <Card>
      <div className="border-b border-app-border p-5"><div className="flex items-center gap-2"><MoonStar size={19} className="text-app-primary"/><h2 className="font-bold text-app-text">Aparência e região</h2></div></div>
      <div className="grid gap-4 p-5 sm:grid-cols-3">
        <label className="grid gap-1.5 text-sm"><span className="font-medium text-app-text">Tema</span><select value={settings.theme} onChange={(e)=>patch('theme', e.target.value as UserSettings['theme'])} className="rounded-xl border border-app-border bg-surface px-3.5 py-2.5 text-app-text"><option value="system">Usar sistema</option><option value="dark">Escuro</option><option value="light">Claro</option></select></label>
        <label className="grid gap-1.5 text-sm"><span className="font-medium text-app-text">Idioma</span><select value={settings.language} disabled className="rounded-xl border border-app-border bg-surface px-3.5 py-2.5 text-app-text"><option value="pt-BR">Português (Brasil)</option></select></label>
        <label className="grid gap-1.5 text-sm"><span className="font-medium text-app-text">Fuso horário</span><select value={settings.timezone} onChange={(e)=>patch('timezone', e.target.value)} className="rounded-xl border border-app-border bg-surface px-3.5 py-2.5 text-app-text"><option value="America/Sao_Paulo">Brasília (São Paulo)</option><option value="America/Manaus">Manaus</option><option value="America/Recife">Recife</option><option value="America/Fortaleza">Fortaleza</option></select></label>
      </div>
    </Card>
    <Card>
      <div className="border-b border-app-border p-5"><div className="flex items-center gap-2"><Bell size={19} className="text-app-primary"/><h2 className="font-bold text-app-text">Notificações</h2></div><p className="mt-1 text-sm text-app-muted">Estas opções controlam apenas os lembretes. Desativá-las não esconde módulos nem apaga seus dados.</p></div>
      <div className="grid gap-3 p-5 sm:grid-cols-2">
        <Toggle checked={settings.notifications} onChange={(v)=>patch('notifications',v)} label="Notificações gerais" description="Chave principal para todos os avisos." icon={Bell}/>
        <Toggle checked={settings.weeklySummary} onChange={(v)=>patch('weeklySummary',v)} label="Resumo semanal" description="Resumo da evolução da semana." icon={Sparkles}/>
        <Toggle checked={settings.habitReminders} onChange={(v)=>patch('habitReminders',v)} label="Hábitos" description="Lembretes de hábitos ainda pendentes." icon={Flag}/>
        <Toggle checked={settings.taskReminders} onChange={(v)=>patch('taskReminders',v)} label="Tarefas" description="Prazos e tarefas atrasadas." icon={ListChecks}/>
        <Toggle checked={settings.goalReminders} onChange={(v)=>patch('goalReminders',v)} label="Metas" description="Prazos e progresso de objetivos." icon={Flag}/>
        <Toggle checked={settings.nutritionReminders} onChange={(v)=>patch('nutritionReminders',v)} label="Nutrição" description="Registro alimentar e hidratação." icon={Salad}/>
        <Toggle checked={settings.workoutReminders} onChange={(v)=>patch('workoutReminders',v)} label="Treinos" description="Rotina e frequência de treinos." icon={Dumbbell}/>
      </div>
    </Card>
    <Card>
      <div className="border-b border-app-border p-5"><div className="flex items-center gap-2"><BellRing size={19} className="text-app-primary"/><h2 className="font-bold text-app-text">Web Push</h2></div><p className="mt-1 text-sm text-app-muted">Receba alertas no dispositivo mesmo quando o LifeTracker não estiver aberto.</p></div>
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="font-semibold text-app-text">{pushEnabled ? 'Servidor de push disponível' : 'Web Push não configurado no servidor'}</p><p className="mt-1 text-sm text-app-muted">{pushDevices} dispositivo(s) inscrito(s) nesta conta.</p></div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={activatePush} disabled={pushBusy || !pushEnabled}><BellRing size={16}/>Ativar neste dispositivo</Button>
          <button onClick={testPush} disabled={pushBusy || pushDevices===0} className="rounded-xl border border-app-border px-4 py-2 text-sm font-semibold text-app-text disabled:opacity-40">Testar</button>
          <button onClick={deactivatePush} disabled={pushBusy || pushDevices===0} className="rounded-xl border border-app-border px-4 py-2 text-sm font-semibold text-app-muted disabled:opacity-40">Desativar neste dispositivo</button>
        </div>
      </div>
    </Card>
    <div className="flex justify-end"><Button onClick={save} disabled={saving}><Save size={16}/>{saving?'Salvando...':'Salvar configurações'}</Button></div>
  </div>
}

