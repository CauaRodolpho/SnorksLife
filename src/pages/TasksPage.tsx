import { useSuggestionLaunch } from '@/features/getting-started/use-suggestion-launch'
import { taskSuggestions } from '@/features/getting-started/suggestions'
import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Circle, Clock3, ListChecks, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { LoadingState } from '@/components/feedback/LoadingState'
import { TaskFormModal } from '@/features/tasks/TaskFormModal'
import { createTask, deleteTask, getTaskSummary, listTasks, updateTask, updateTaskStatus } from '@/features/tasks/task.service'
import type { Task, TaskInput, TaskPriority, TaskStatus, TaskSummary } from '@/features/tasks/task.types'

const emptySummary: TaskSummary = { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0, dueToday: 0 }
const priorityLabel: Record<TaskPriority,string> = { low:'Baixa', medium:'Média', high:'Alta' }
const statusLabel: Record<TaskStatus,string> = { pending:'Pendente', in_progress:'Em andamento', completed:'Concluída' }

function formatDate(value?: string | null) {
  if (!value) return 'Sem prazo'
  return new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export function TasksPage() {
  const [tasks,setTasks]=useState<Task[]>([])
  const [summary,setSummary]=useState<TaskSummary>(emptySummary)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [search,setSearch]=useState('')
  const [statusFilter,setStatusFilter]=useState<'all'|TaskStatus>('all')
  const [priorityFilter,setPriorityFilter]=useState<'all'|TaskPriority>('all')
  const [editing,setEditing]=useState<Task|null>(null)
  const [modalOpen,setModalOpen]=useState(false)
  const [busyId,setBusyId]=useState<string|null>(null)


 const { initialDraft, clearSuggestion } = useSuggestionLaunch(taskSuggestions, setModalOpen, setEditing)
  async function load(){try{setLoading(true);setError('');const [t,s]=await Promise.all([listTasks(),getTaskSummary()]);setTasks(t);setSummary(s)}catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar suas tarefas.')}finally{setLoading(false)}}
  useEffect(()=>{void load()},[])

  const filtered=useMemo(()=>{const q=search.trim().toLowerCase();return tasks.filter(task=>{
    const matchesSearch=!q||task.title.toLowerCase().includes(q)||(task.description??'').toLowerCase().includes(q)
    const matchesStatus=statusFilter==='all'||task.status===statusFilter
    const matchesPriority=priorityFilter==='all'||task.priority===priorityFilter
    return matchesSearch&&matchesStatus&&matchesPriority
  })},[tasks,search,statusFilter,priorityFilter])

  async function submit(input:TaskInput){editing?await updateTask(editing.id,input):await createTask(input);await load()}
  async function setStatus(task:Task,status:TaskStatus){try{setBusyId(task.id);await updateTaskStatus(task.id,status);await load()}finally{setBusyId(null)}}
  async function remove(id:string){if(!confirm('Excluir esta tarefa?'))return;await deleteTask(id);await load()}

  if(loading)return <LoadingState/>
  if(error&&tasks.length===0)return <ErrorState title="Não foi possível carregar as tarefas" description={error} onRetry={()=>void load()}/>

  const cards=[
    {label:'Pendentes',value:summary.pending,icon:Circle},
    {label:'Em andamento',value:summary.inProgress,icon:Clock3},
    {label:'Concluídas',value:summary.completed,icon:CheckCircle2},
    {label:'Atrasadas',value:summary.overdue,icon:AlertTriangle},
  ]

  return <div>
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-medium text-app-primary">PRODUTIVIDADE</p><h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Tarefas</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-app-muted">Organize prioridades, acompanhe prazos e conclua somente o que realmente foi feito.</p></div><Button onClick={()=>{setEditing(null);setModalOpen(true)}}><Plus size={16}/>Criar tarefa</Button></div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({label,value,icon:Icon})=><Card key={label} className="p-5"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-app-muted">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div><div className="grid size-10 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Icon size={18}/></div></div></Card>)}</div>

    <Card className="mt-6">
      <div className="flex flex-col gap-3 border-b border-app-border p-5 xl:flex-row xl:items-center xl:justify-between"><div><h2 className="font-semibold">Sua lista</h2><p className="mt-1 text-xs text-app-muted">{summary.dueToday} com prazo para hoje • {summary.total} no total</p></div><div className="flex flex-col gap-2 sm:flex-row"><div className="relative min-w-0 sm:w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-app-muted" size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} aria-label="Buscar tarefa" placeholder="Buscar tarefa" className="w-full rounded-xl border border-app-border bg-surface py-2.5 pl-9 pr-3 text-sm outline-none focus:border-app-primary"/></div><select aria-label="Filtrar por status" value={statusFilter} onChange={e=>setStatusFilter(e.target.value as 'all'|TaskStatus)} className="rounded-xl border border-app-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-app-primary"><option value="all">Todos os status</option><option value="pending">Pendentes</option><option value="in_progress">Em andamento</option><option value="completed">Concluídas</option></select><select aria-label="Filtrar por prioridade" value={priorityFilter} onChange={e=>setPriorityFilter(e.target.value as 'all'|TaskPriority)} className="rounded-xl border border-app-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-app-primary"><option value="all">Todas prioridades</option><option value="high">Alta</option><option value="medium">Média</option><option value="low">Baixa</option></select></div></div>

      {tasks.length===0?<EmptyState icon={ListChecks} title="Nenhuma tarefa criada" description="Sua lista começa vazia. Crie a primeira tarefa para começar a organizar suas prioridades." actionLabel="Criar primeira tarefa" onAction={()=>{setEditing(null);setModalOpen(true)}}/>:filtered.length===0?<div className="p-10 text-center text-sm text-app-muted">Nenhuma tarefa encontrada com esses filtros.</div>:<div className="divide-y divide-app-border">{filtered.map(task=><div key={task.id} className="p-5"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className={`font-semibold ${task.status==='completed'?'text-app-muted line-through':''}`}>{task.title}</h3><span className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-app-muted">{priorityLabel[task.priority]}</span><span className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-app-muted">{statusLabel[task.status]}</span>{task.isOverdue?<span className="rounded-full bg-red-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-app-danger">Atrasada</span>:task.isDueToday?<span className="rounded-full bg-amber-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-600">Hoje</span>:null}</div>{task.description?<p className="mt-1 text-sm text-app-muted">{task.description}</p>:null}<p className="mt-2 text-xs text-app-muted">Prazo: <strong className="text-app-text">{formatDate(task.dueAt)}</strong>{task.completedAt?` • concluída em ${formatDate(task.completedAt)}`:''}</p></div><div className="flex flex-wrap items-center gap-2">{task.status!=='completed'?<><Button variant="secondary" disabled={busyId===task.id} onClick={()=>void setStatus(task,task.status==='pending'?'in_progress':'pending')}>{task.status==='pending'?<><Clock3 size={15}/>Iniciar</>:<><Circle size={15}/>Pausar</>}</Button><Button disabled={busyId===task.id} onClick={()=>void setStatus(task,'completed')}><CheckCircle2 size={15}/>Concluir</Button></>:<Button variant="secondary" disabled={busyId===task.id} onClick={()=>void setStatus(task,'pending')}><Circle size={15}/>Reabrir</Button>}<Button variant="ghost" aria-label="Editar tarefa" className="size-11 p-0" onClick={()=>{setEditing(task);setModalOpen(true)}}><Pencil size={15}/></Button><Button variant="ghost" aria-label="Excluir tarefa" className="size-11 p-0 text-app-danger" onClick={()=>void remove(task.id)}><Trash2 size={15}/></Button></div></div></div>)}</div>}
    </Card>
    <TaskFormModal initialDraft={initialDraft} open={modalOpen} task={editing} onClose={()=>{setModalOpen(false);clearSuggestion()}} onSubmit={submit}/>
  </div>
}
