import { useQuickCreate } from '@/components/layout/useQuickCreate'
import { Link } from 'react-router'
import { useEffect, useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, CircleDollarSign, Pencil, Plus, ReceiptText, Search, Trash2, WalletCards } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { LoadingState } from '@/components/feedback/LoadingState'
import { TransactionFormModal } from '@/features/finance/TransactionFormModal'
import { createTransaction, deleteTransaction, getFinanceSummary, listTransactions, updateTransaction } from '@/features/finance/finance.service'
import type { FinanceSummary, FinancialTransaction, TransactionInput, TransactionType } from '@/features/finance/finance.types'

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const shortMonth = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
const fullDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

const emptySummary: FinanceSummary = { balance: 0, totalIncome: 0, totalExpense: 0, transactionCount: 0, monthly: [] }

type Filter = 'all' | TransactionType

export function FinancePage() {
  useQuickCreate(() => { setEditing(null); setModalOpen(true) })
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([])
  const [summary, setSummary] = useState<FinanceSummary>(emptySummary)
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<FinancialTransaction | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load() {
    setStatus('loading')
    try {
      const [transactionsData, summaryData] = await Promise.all([listTransactions(), getFinanceSummary()])
      setTransactions(transactionsData.transactions)
      setSummary(summaryData)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  useEffect(() => { void load() }, [])

  const visibleTransactions = useMemo(() => {
    const query = search.trim().toLowerCase()
    return transactions.filter((transaction) => {
      const matchesType = filter === 'all' || transaction.type === filter
      const matchesSearch = !query || transaction.description.toLowerCase().includes(query) || transaction.category?.toLowerCase().includes(query)
      return matchesType && matchesSearch
    })
  }, [filter, search, transactions])

  const chartMax = Math.max(1, ...summary.monthly.flatMap((item) => [item.income, item.expense]))

  async function saveTransaction(input: TransactionInput) {
    if (editing) await updateTransaction(editing.id, input)
    else await createTransaction(input)
    setEditing(null)
    await load()
  }

  async function removeTransaction(transaction: FinancialTransaction) {
    if (!window.confirm(`Excluir "${transaction.description}"? Esta ação não pode ser desfeita.`)) return
    setDeletingId(transaction.id)
    try {
      await deleteTransaction(transaction.id)
      await load()
    } finally {
      setDeletingId(null)
    }
  }

  if (status === 'loading') return <LoadingState />
  if (status === 'error') return <ErrorState title="Não foi possível carregar suas finanças" description="Verifique se a API está rodando e tente novamente." onRetry={() => void load()} />

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-app-primary">FINANCEIRO</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Controle do seu dinheiro</h1><Link to="/finance-planning" className="mt-3 inline-flex rounded-xl bg-surface-muted px-4 py-2 text-sm font-semibold">Planejamento financeiro</Link>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-app-muted">Receitas e despesas registradas por você. Saldo e análises são calculados automaticamente a partir do banco.</p>
        </div>
        <Button onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={17} /> Adicionar movimentação</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <FinanceMetric label="Saldo atual" value={money.format(summary.balance)} icon={WalletCards} />
        <FinanceMetric label="Receitas" value={money.format(summary.totalIncome)} icon={ArrowUpRight} tone="success" />
        <FinanceMetric label="Despesas" value={money.format(summary.totalExpense)} icon={ArrowDownRight} tone="danger" />
        <FinanceMetric label="Movimentações" value={String(summary.transactionCount)} icon={ReceiptText} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-semibold">Evolução dos últimos 6 meses</h2>
            <p className="mt-1 text-xs text-app-muted">Somente movimentações reais cadastradas na sua conta.</p>
          </div>
          <div className="grid min-h-48 grid-cols-6 items-end gap-2 sm:gap-4">
            {summary.monthly.map((item) => {
              const date = new Date(`${item.month}-01T12:00:00`)
              return (
                <div key={item.month} className="flex h-44 flex-col justify-end gap-2">
                  <div className="flex flex-1 items-end justify-center gap-1">
                    <div title={`Receitas: ${money.format(item.income)}`} className="w-2.5 rounded-t-md bg-app-success/80 sm:w-4" style={{ height: `${Math.max(item.income > 0 ? 5 : 0, (item.income / chartMax) * 100)}%` }} />
                    <div title={`Despesas: ${money.format(item.expense)}`} className="w-2.5 rounded-t-md bg-app-danger/80 sm:w-4" style={{ height: `${Math.max(item.expense > 0 ? 5 : 0, (item.expense / chartMax) * 100)}%` }} />
                  </div>
                  <span className="text-center text-[10px] capitalize text-app-muted sm:text-xs">{shortMonth.format(date).replace('.', '')}</span>
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex gap-4 text-xs text-app-muted"><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-app-success" />Receitas</span><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-app-danger" />Despesas</span></div>
        </Card>

        <Card className="p-5 sm:p-6">
          <p className="text-sm font-medium text-app-muted">Resultado financeiro</p>
          <p className={`mt-3 text-3xl font-bold ${summary.balance < 0 ? 'text-app-danger' : summary.balance > 0 ? 'text-app-success' : ''}`}>{money.format(summary.balance)}</p>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between border-b border-app-border pb-3"><span className="text-app-muted">Entradas</span><strong className="text-app-success">{money.format(summary.totalIncome)}</strong></div>
            <div className="flex justify-between border-b border-app-border pb-3"><span className="text-app-muted">Saídas</span><strong className="text-app-danger">{money.format(summary.totalExpense)}</strong></div>
            <div className="flex justify-between"><span className="text-app-muted">Registros</span><strong>{summary.transactionCount}</strong></div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-app-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div><h2 className="font-semibold">Histórico</h2><p className="mt-1 text-xs text-app-muted">Todas as suas movimentações financeiras.</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex rounded-xl bg-surface-muted p-1">
              {([['all', 'Todas'], ['income', 'Receitas'], ['expense', 'Despesas']] as const).map(([value, label]) => <button key={value} onClick={() => setFilter(value)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${filter === value ? 'bg-surface text-app-text shadow-sm' : 'text-app-muted'}`}>{label}</button>)}
            </div>
            <label className="flex items-center gap-2 rounded-xl border border-app-border bg-surface px-3 py-2 text-sm"><Search size={15} className="text-app-muted" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." className="min-w-0 bg-transparent outline-none placeholder:text-app-muted" /></label>
          </div>
        </div>

        {transactions.length === 0 ? (
          <EmptyState icon={CircleDollarSign} title="Nenhuma movimentação ainda" description="Adicione sua primeira receita ou despesa. O saldo começará a ser calculado automaticamente." actionLabel="Adicionar primeira movimentação" onAction={() => { setEditing(null); setModalOpen(true) }} />
        ) : visibleTransactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-app-muted">Nenhuma movimentação encontrada com esses filtros.</div>
        ) : (
          <div className="divide-y divide-app-border">
            {visibleTransactions.map((transaction) => (
              <div key={transaction.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${transaction.type === 'income' ? 'bg-app-success/10 text-app-success' : 'bg-app-danger/10 text-app-danger'}`}>{transaction.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}</div>
                  <div className="min-w-0"><p className="truncate font-semibold">{transaction.description}</p><p className="mt-1 text-xs text-app-muted">{transaction.category || 'Sem categoria'} • {fullDate.format(new Date(transaction.occurredAt))}</p></div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
                  <strong className={transaction.type === 'income' ? 'text-app-success' : 'text-app-danger'}>{transaction.type === 'income' ? '+' : '-'} {money.format(transaction.amount)}</strong>
                  <div className="ml-auto flex shrink-0 gap-2">
                    <Button variant="ghost" iconOnly className="border border-app-border" aria-label={`Editar ${transaction.description}`} title="Editar" onClick={() => { setEditing(transaction); setModalOpen(true) }}><Pencil size={20} /></Button>
                    <Button variant="ghost" iconOnly className="border border-app-danger/30 text-app-danger hover:text-app-danger" aria-label={`Excluir ${transaction.description}`} title="Excluir" disabled={deletingId === transaction.id} onClick={() => void removeTransaction(transaction)}><Trash2 size={20} /></Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <TransactionFormModal open={modalOpen} transaction={editing} onClose={() => { setModalOpen(false); setEditing(null) }} onSubmit={saveTransaction} />
    </div>
  )
}

function FinanceMetric({ label, value, icon: Icon, tone }: { label: string; value: string; icon: typeof CircleDollarSign; tone?: 'success' | 'danger' }) {
  const toneClass = tone === 'success' ? 'bg-app-success/10 text-app-success' : tone === 'danger' ? 'bg-app-danger/10 text-app-danger' : 'bg-app-primary-soft text-app-primary'
  return <Card className="p-5"><div className="flex items-start justify-between"><div><p className="text-sm text-app-muted">{label}</p><p className="mt-2 text-xl font-bold tracking-tight">{value}</p></div><div className={`grid size-10 place-items-center rounded-xl ${toneClass}`}><Icon size={18} /></div></div></Card>
}
