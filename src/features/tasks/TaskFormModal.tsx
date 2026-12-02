import { SuggestionPicker } from '@/features/getting-started/SuggestionPicker'
import { taskSuggestions } from '@/features/getting-started/suggestions'
import { ModalDialog } from '@/components/ui/ModalDialog'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { Task, TaskInput, TaskPriority, TaskStatus } from './task.types'

const initial: TaskInput = { title: '', description: '', priority: 'medium', status: 'pending', dueAt: null }

function toLocalInput(value?: string | null) {
  if (!value) return ''
  const d = new Date(value)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function TaskFormModal({ open, task, onClose, onSubmit, initialDraft }: { initialDraft?: TaskInput; open: boolean; task: Task | null; onClose: () => void; onSubmit: (input: TaskInput) => Promise<void> }) {
  const [form, setForm] = useState<TaskInput>(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(task ? {
      title: task.title,
      description: task.description ?? '',
      priority: task.priority,
      status: task.status,
      dueAt: task.dueAt ?? null,
    } : structuredClone(initialDraft ?? initial))
  }, [open, task, initialDraft])

  if (!open) return null

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      setSaving(true)
      setError('')
      await onSubmit({ ...form, dueAt: form.dueAt || null })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar a tarefa.')
    } finally {
      setSaving(false)
    }
  }

  return <ModalDialog label="Formulário de tarefa" onClose={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
    <div className="w-full max-w-xl rounded-2xl border border-app-border bg-surface shadow-2xl">
      <div className="flex items-center justify-between border-b border-app-border px-5 py-4">
        <div><h2 className="font-semibold">{task ? 'Editar tarefa' : 'Nova tarefa'}</h2><p className="mt-1 text-xs text-app-muted">Organize o que precisa ser feito com prazo e prioridade.</p></div>
        <Button variant="ghost" className="size-11 p-0" aria-label="Fechar formulário" onClick={onClose}><X size={17}/></Button>
      </div>
      <form onSubmit={submit} className="space-y-4 p-5">{!task && <SuggestionPicker suggestions={taskSuggestions} onSelect={setForm} onReset={()=>setForm({...initial})}/>} 
        <Input label="Título" placeholder="Ex.: Finalizar tela do dashboard" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required />
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Descrição (opcional)</span><textarea rows={3} className="resize-none rounded-xl border border-app-border bg-surface px-3.5 py-2.5 outline-none focus:border-app-primary" placeholder="Detalhes importantes da tarefa" value={form.description ?? ''} onChange={e=>setForm({...form,description:e.target.value})}/></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm"><span className="font-medium">Prioridade</span><select className="rounded-xl border border-app-border bg-surface px-3.5 py-2.5 outline-none focus:border-app-primary" value={form.priority} onChange={e=>setForm({...form,priority:e.target.value as TaskPriority})}><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option></select></label>
          <label className="grid gap-1.5 text-sm"><span className="font-medium">Status</span><select className="rounded-xl border border-app-border bg-surface px-3.5 py-2.5 outline-none focus:border-app-primary" value={form.status} onChange={e=>setForm({...form,status:e.target.value as TaskStatus})}><option value="pending">Pendente</option><option value="in_progress">Em andamento</option><option value="completed">Concluída</option></select></label>
        </div>
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Prazo (opcional)</span><input type="datetime-local" className="rounded-xl border border-app-border bg-surface px-3.5 py-2.5 outline-none focus:border-app-primary" value={toLocalInput(form.dueAt)} onChange={e=>setForm({...form,dueAt:e.target.value ? new Date(e.target.value).toISOString() : null})}/></label>
        {error ? <p className="text-sm text-app-danger">{error}</p> : null}
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Salvando...' : task ? 'Salvar alterações' : 'Criar tarefa'}</Button></div>
      </form>
    </div>
  </ModalDialog>
}
