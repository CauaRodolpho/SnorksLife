import { ModalDialog } from '@/components/ui/ModalDialog'
import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { FinancialTransaction, TransactionInput, TransactionType } from './finance.types'

const categories = ['Salário', 'Freelance', 'Investimentos', 'Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Lazer', 'Educação', 'Outros']

interface Props {
  open: boolean
  transaction?: FinancialTransaction | null
  onClose: () => void
  onSubmit: (input: TransactionInput) => Promise<void>
}

function dateForInput(value?: string) {
  if (!value) return new Date().toISOString().slice(0, 10)
  return value.slice(0, 10)
}

export function TransactionFormModal({ open, transaction, onClose, onSubmit }: Props) {
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [occurredAt, setOccurredAt] = useState(dateForInput())
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setType(transaction?.type ?? 'expense')
    setAmount(transaction ? String(transaction.amount).replace('.', ',') : '')
    setDescription(transaction?.description ?? '')
    setCategory(transaction?.category ?? '')
    setOccurredAt(dateForInput(transaction?.occurredAt))
    setNotes(transaction?.notes ?? '')
    setError('')
  }, [open, transaction])

  if (!open) return null

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const numericAmount = Number(amount.replace(',', '.'))
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Informe um valor maior que zero.')
      return
    }
    if (description.trim().length < 2) {
      setError('Informe uma descrição para a movimentação.')
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSubmit({
        type,
        amount: numericAmount,
        description: description.trim(),
        category: category || undefined,
        occurredAt: `${occurredAt}T12:00:00`,
        notes: notes.trim() || undefined,
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar a movimentação.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <ModalDialog label="Movimentação financeira" onClose={onClose} className="fixed inset-0 z-50 grid place-items-end bg-black/55 p-0 backdrop-blur-sm sm:place-items-center sm:p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-app-border bg-surface p-5 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-app-primary">Financeiro</p>
            <h2 className="mt-1 text-xl font-bold">{transaction ? 'Editar movimentação' : 'Nova movimentação'}</h2>
          </div>
          <Button variant="ghost" className="size-10 p-0" onClick={onClose} aria-label="Fechar"><X size={18} /></Button>
        </div>

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-surface-muted p-1.5">
            <button type="button" onClick={() => setType('income')} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${type === 'income' ? 'bg-surface text-app-success shadow-sm' : 'text-app-muted'}`}>Receita</button>
            <button type="button" onClick={() => setType('expense')} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${type === 'expense' ? 'bg-surface text-app-danger shadow-sm' : 'text-app-muted'}`}>Despesa</button>
          </div>

          <Input label="Valor" inputMode="decimal" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
          <Input label="Descrição" placeholder="Ex.: Mercado, salário, academia..." value={description} onChange={(e) => setDescription(e.target.value)} maxLength={120} />

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Categoria</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl border border-app-border bg-surface px-3.5 py-2.5 text-app-text outline-none focus:border-app-primary">
              <option value="">Sem categoria</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>

          <Input label="Data" type="date" value={occurredAt} onChange={(e) => setOccurredAt(e.target.value)} />

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Observação <span className="font-normal text-app-muted">(opcional)</span></span>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={500} placeholder="Detalhes que você queira lembrar..." className="w-full resize-none rounded-xl border border-app-border bg-surface px-3.5 py-2.5 text-app-text outline-none placeholder:text-app-muted/70 focus:border-app-primary focus:ring-2 focus:ring-app-primary/15" />
          </label>

          {error ? <p className="rounded-xl bg-app-danger/10 px-3.5 py-3 text-sm text-app-danger">{error}</p> : null}

          <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Salvando...' : transaction ? 'Salvar alterações' : 'Adicionar movimentação'}</Button>
          </div>
        </form>
      </div>
    </ModalDialog>
  )
}
