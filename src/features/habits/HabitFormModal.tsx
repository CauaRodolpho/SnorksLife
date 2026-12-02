import { SuggestionPicker } from '@/features/getting-started/SuggestionPicker'
import { habitSuggestions } from '@/features/getting-started/suggestions'
import { ModalDialog } from '@/components/ui/ModalDialog'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { Habit, HabitFrequency, HabitInput } from './habit.types'

const initial: HabitInput = { name: '', description: '', frequency: 'daily', targetPerWeek: 7, isActive: true }

export function HabitFormModal({ open, habit, onClose, onSubmit, initialDraft }: { initialDraft?: HabitInput; open: boolean; habit: Habit | null; onClose: () => void; onSubmit: (input: HabitInput) => Promise<void> }) {
  const [form, setForm] = useState<HabitInput>(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(habit ? { name: habit.name, description: habit.description ?? '', frequency: habit.frequency, targetPerWeek: habit.targetPerWeek, isActive: habit.isActive } : structuredClone(initialDraft ?? initial))
  }, [open, habit, initialDraft])

  if (!open) return null

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      setSaving(true); setError('')
      await onSubmit({ ...form, targetPerWeek: form.frequency === 'daily' ? 7 : form.frequency === 'weekdays' ? 5 : form.targetPerWeek })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o hábito.')
    } finally { setSaving(false) }
  }

  return <ModalDialog label="Formulário de hábito" onClose={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
    <div className="w-full max-w-lg rounded-2xl border border-app-border bg-surface shadow-2xl">
      <div className="flex items-center justify-between border-b border-app-border px-5 py-4"><div><h2 className="font-semibold">{habit ? 'Editar hábito' : 'Novo hábito'}</h2><p className="mt-1 text-xs text-app-muted">Defina algo que você realmente quer acompanhar.</p></div><Button variant="ghost" className="size-11 p-0" aria-label="Fechar formulário" onClick={onClose}><X size={17}/></Button></div>
      <form onSubmit={submit} className="space-y-4 p-5">{!habit && <SuggestionPicker suggestions={habitSuggestions} onSelect={setForm} onReset={()=>setForm({...initial})}/>} 
        <Input label="Nome do hábito" placeholder="Ex.: Ler 20 minutos" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
        <Input label="Descrição (opcional)" placeholder="Por que esse hábito importa?" value={form.description ?? ''} onChange={e=>setForm({...form,description:e.target.value})} />
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Frequência</span><select className="rounded-xl border border-app-border bg-surface px-3.5 py-2.5 outline-none focus:border-app-primary" value={form.frequency} onChange={e=>setForm({...form,frequency:e.target.value as HabitFrequency})}><option value="daily">Todos os dias</option><option value="weekdays">Dias úteis</option><option value="weekly">Meta semanal</option></select></label>
        {form.frequency === 'weekly' ? <Input label="Quantas vezes por semana?" type="number" min="1" max="7" value={form.targetPerWeek} onChange={e=>setForm({...form,targetPerWeek:Number(e.target.value)})} /> : null}
        <label className="flex items-center gap-3 rounded-xl border border-app-border p-3 text-sm"><input type="checkbox" checked={form.isActive} onChange={e=>setForm({...form,isActive:e.target.checked})}/><span><strong>Hábito ativo</strong><span className="mt-0.5 block text-xs text-app-muted">Hábitos inativos ficam no histórico, mas não entram nas métricas atuais.</span></span></label>
        {error ? <p className="text-sm text-app-danger">{error}</p> : null}
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={saving}>{saving?'Salvando...':habit?'Salvar alterações':'Criar hábito'}</Button></div>
      </form>
    </div>
  </ModalDialog>
}
