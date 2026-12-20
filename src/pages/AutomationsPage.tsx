import { ActivityRulesPanel } from '@/features/automations/ActivityRulesPanel'
import { useEffect, useState } from 'react'
import { Bot, CalendarClock, CheckCircle2, Clock3, Plus, Power, Trash2 } from 'lucide-react'
import { ReadingRulesPanel } from '@/features/library/ReadingRulesPanel'
import { Card } from '@/components/ui/Card'
import { createAutomation, deleteAutomation, listAutomations, toggleAutomation, type Automation, type AutomationAction } from '@/features/automations/automation.service'

const dayLabels=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']

export function AutomationsPage(){
  const [items,setItems]=useState<Automation[]>([])
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState('')
  const [form,setForm]=useState({
    name:'',actionType:'create_task' as AutomationAction,frequency:'daily' as 'daily'|'weekly',
    daysOfWeek:[1,2,3,4,5] as number[],time:'08:00',
    taskTitle:'',priority:'medium',summaryTitle:'Resumo semanal do SnorksLife',habitName:'',reminderTitle:'Lembrete',reminderMessage:'',
  })

  async function load(){try{const r=await listAutomations();setItems(r.automations)}catch(e){setError(e instanceof Error?e.message:'Falha ao carregar.')}finally{setLoading(false)}}
  useEffect(()=>{void load()},[])

  async function submit(e:React.FormEvent){
    e.preventDefault();setSaving(true);setError('')
    try{
      const [hour,minute]=form.time.split(':').map(Number)
      await createAutomation({
        name:form.name,
        actionType:form.actionType,
        frequency:form.frequency,
        daysOfWeek:form.frequency==='weekly'?form.daysOfWeek:[],
        hour,minute,
        timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Sao_Paulo',
        isEnabled:true,
        payload:form.actionType==='create_task'
          ? {title:form.taskTitle,priority:form.priority}
          : form.actionType==='weekly_summary'
            ? {title:form.summaryTitle}
            : form.actionType==='habit_reminder'
              ? {habitName:form.habitName,message:form.reminderMessage||undefined}
              : {title:form.reminderTitle,message:form.reminderMessage,actionPath:'/dashboard'},
      })
      setForm(v=>({...v,name:'',taskTitle:''}))
      await load()
    }catch(e){setError(e instanceof Error?e.message:'Não foi possível criar.')}finally{setSaving(false)}
  }

  if(loading)return <div className="py-16 text-center text-app-muted">Carregando automações...</div>

  return <div className="space-y-6">
    <div><p className="text-sm font-semibold text-app-primary">Custo de execução: zero IA</p><h1 className="mt-1 flex items-center gap-2 text-3xl font-bold text-app-text"><CalendarClock className="text-app-primary"/>Automações</h1><p className="mt-2 max-w-2xl text-sm text-app-muted">Crie rotinas recorrentes executadas pelo próprio backend do SnorksLife. Depois de salvas, elas não precisam chamar Gemini.</p></div>

    {error&&<div className="rounded-xl border border-app-danger/30 bg-app-danger/10 p-3 text-sm text-app-danger">{error}</div>}

    <ActivityRulesPanel/>
    <ReadingRulesPanel manage/>
    <Card>
      <form onSubmit={submit} className="grid gap-4 p-5 lg:grid-cols-2">
        <div className="lg:col-span-2"><label className="text-sm font-medium text-app-text">Nome da automação</label><input required value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text outline-none focus:border-app-primary" placeholder="Ex.: Revisar hábitos pela manhã"/></div>
        <div><label className="text-sm font-medium text-app-text">Ação</label><select value={form.actionType} onChange={e=>setForm(v=>({...v,actionType:e.target.value as AutomationAction}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text"><option value="create_task">Criar tarefa automaticamente</option><option value="weekly_summary">Gerar resumo semanal</option><option value="habit_reminder">Lembrete de hábito</option><option value="custom_reminder">Lembrete personalizado</option></select></div>
        <div><label className="text-sm font-medium text-app-text">Frequência</label><select value={form.frequency} onChange={e=>setForm(v=>({...v,frequency:e.target.value as 'daily'|'weekly'}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text"><option value="daily">Todos os dias</option><option value="weekly">Dias da semana</option></select></div>
        <div><label className="text-sm font-medium text-app-text">Horário</label><input type="time" required value={form.time} onChange={e=>setForm(v=>({...v,time:e.target.value}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text"/></div>
        {form.actionType==='create_task'?<div><label className="text-sm font-medium text-app-text">Título da tarefa</label><input required value={form.taskTitle} onChange={e=>setForm(v=>({...v,taskTitle:e.target.value}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text" placeholder="Revisar hábitos"/></div>
        :form.actionType==='weekly_summary'?<div><label className="text-sm font-medium text-app-text">Título do resumo</label><input required value={form.summaryTitle} onChange={e=>setForm(v=>({...v,summaryTitle:e.target.value}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text"/></div>
        :form.actionType==='habit_reminder'?<div><label className="text-sm font-medium text-app-text">Nome do hábito</label><input required value={form.habitName} onChange={e=>setForm(v=>({...v,habitName:e.target.value}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text" placeholder="Treinar"/></div>
        :<div><label className="text-sm font-medium text-app-text">Título do lembrete</label><input required value={form.reminderTitle} onChange={e=>setForm(v=>({...v,reminderTitle:e.target.value}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text"/></div>}
        {(form.actionType==='habit_reminder'||form.actionType==='custom_reminder')&&<div><label className="text-sm font-medium text-app-text">Mensagem</label><input required={form.actionType==='custom_reminder'} value={form.reminderMessage} onChange={e=>setForm(v=>({...v,reminderMessage:e.target.value}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text" placeholder="Hora de manter sua rotina"/></div>}
        {form.actionType==='create_task'&&<div><label className="text-sm font-medium text-app-text">Prioridade</label><select value={form.priority} onChange={e=>setForm(v=>({...v,priority:e.target.value}))} className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-app-text"><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option></select></div>}
        {form.frequency==='weekly'&&<div className="lg:col-span-2"><p className="text-sm font-medium text-app-text">Dias</p><div className="mt-2 flex flex-wrap gap-2">{dayLabels.map((label,index)=>{const active=form.daysOfWeek.includes(index);return <button type="button" key={label} onClick={()=>setForm(v=>({...v,daysOfWeek:active?v.daysOfWeek.filter(d=>d!==index):[...v.daysOfWeek,index]}))} className={`rounded-xl border px-3 py-2 text-sm ${active?'border-app-primary bg-app-primary-soft text-app-primary':'border-app-border text-app-muted'}`}>{label}</button>})}</div></div>}
        <div className="lg:col-span-2 flex justify-end"><button disabled={saving} className="flex items-center gap-2 rounded-xl bg-app-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"><Plus size={16}/>{saving?'Salvando...':'Criar automação'}</button></div>
      </form>
    </Card>

    <div className="grid gap-4 md:grid-cols-2">
      {items.length===0&&<Card className="md:col-span-2 p-8 text-center"><Bot className="mx-auto text-app-muted"/><p className="mt-3 font-semibold text-app-text">Nenhuma automação criada</p><p className="mt-1 text-sm text-app-muted">Crie sua primeira rotina acima.</p></Card>}
      {items.map(item=><Card key={item.id} className="p-5">
        <div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><span className={`size-2 rounded-full ${item.isEnabled?'bg-app-success':'bg-app-muted'}`}/><h3 className="font-bold text-app-text">{item.name}</h3></div><p className="mt-1 text-sm text-app-muted">{item.actionType==='create_task'?'Criar tarefa':item.actionType==='weekly_summary'?'Resumo semanal':item.actionType==='habit_reminder'?'Lembrete de hábito':'Lembrete personalizado'}</p></div><button onClick={()=>void deleteAutomation(item.id).then(load)} className="rounded-lg p-2 text-app-muted hover:bg-surface-muted hover:text-app-danger"><Trash2 size={16}/></button></div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-app-muted"><span className="rounded-full border border-app-border px-2 py-1"><Clock3 size={12} className="mr-1 inline"/>{String(item.hour).padStart(2,'0')}:{String(item.minute).padStart(2,'0')}</span><span className="rounded-full border border-app-border px-2 py-1">{item.frequency==='daily'?'Todos os dias':item.daysOfWeek.map(d=>dayLabels[d]).join(', ')}</span></div>
        <p className="mt-3 text-xs text-app-muted">Fuso: {item.timezone}{item.lastRunAt?` • Última execução: ${new Date(item.lastRunAt).toLocaleString('pt-BR')}`:''}</p>
        <button onClick={()=>void toggleAutomation(item.id).then(load)} className="mt-4 flex items-center gap-2 rounded-xl border border-app-border px-3 py-2 text-sm font-semibold text-app-text"><Power size={15}/>{item.isEnabled?'Desativar':'Ativar'}</button>
      </Card>)}
    </div>
  </div>
}

