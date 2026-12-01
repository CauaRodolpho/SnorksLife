import { ModalDialog } from '@/components/ui/ModalDialog'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import type { CalendarEventInput, CalendarItem } from './calendar.types'

interface Props {
  open: boolean
  event: CalendarItem | null
  initialDate?: Date | null
  onClose: () => void
  onSubmit: (input: CalendarEventInput) => Promise<void>
}

function toLocalInput(value: Date | string) {
  const date = new Date(value)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function CalendarEventFormModal({ open, event, initialDate, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    const start = event ? new Date(event.startsAt) : initialDate ? new Date(initialDate) : new Date()
    if (!event) start.setHours(9, 0, 0, 0)
    const end = event?.endsAt ? new Date(event.endsAt) : new Date(start.getTime() + 60 * 60_000)
    setTitle(event?.title ?? '')
    setDescription(event?.description ?? '')
    setStartsAt(toLocalInput(start))
    setEndsAt(toLocalInput(end))
    setError('')
  }, [open, event, initialDate])

  if (!open) return null

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (title.trim().length < 2) return setError('Informe um título com pelo menos 2 caracteres.')
    const start = new Date(startsAt)
    const end = endsAt ? new Date(endsAt) : null
    if (end && end < start) return setError('O término não pode acontecer antes do início.')
    try {
      setSaving(true)
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        startsAt: start.toISOString(),
        endsAt: end?.toISOString() ?? null,
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o evento.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <ModalDialog label="Evento do calendário" onClose={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-app-border p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-app-primary">Agenda</p>
            <h2 className="mt-1 text-xl font-bold">{event ? 'Editar evento' : 'Novo evento'}</h2>
          </div>
          <Button variant="ghost" className="size-11 p-0" aria-label="Fechar formulário" onClick={onClose}><X size={18}/></Button>
        </div>
        <form className="grid gap-4 p-5" onSubmit={submit}>
          <Input label="Título" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Consulta, reunião, compromisso" />
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Descrição</span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full resize-none rounded-xl border border-app-border bg-surface px-3.5 py-2.5 outline-none focus:border-app-primary" placeholder="Observações opcionais" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Início" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
            <Input label="Término" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
          </div>
          {error ? <p className="text-sm text-app-danger">{error}</p> : null}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Salvando...' : event ? 'Salvar alterações' : 'Criar evento'}</Button>
          </div>
        </form>
      </Card>
    </ModalDialog>
  )
}
