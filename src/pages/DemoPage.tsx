import { useState } from 'react'
import { Link } from 'react-router'
import { Activity, ArrowRight, Check, RotateCcw } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { PublicFooter } from '@/components/layout/PublicFooter'

const examples = [
  { id: 'read', name: 'Ler por 15 minutos', detail: 'Hábito · Todos os dias' },
  { id: 'plan', name: 'Planejar a semana', detail: 'Tarefa · Prioridade média' },
  { id: 'walk', name: 'Fazer uma caminhada', detail: 'Hábito · Dias úteis' },
]
const transactions = [{ title: 'Projeto de exemplo', amount: 250000 }, { title: 'Mercado de exemplo', amount: -32000 }, { title: 'Transporte de exemplo', amount: -18000 }]
const money = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function DemoPage() {
  const [view, setView] = useState('routine')
  const [done, setDone] = useState<string[]>([])
  return <main className="min-h-screen bg-app-bg px-4 py-6 text-app-text sm:px-8">
    <div className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-app-border pb-5"><Link to="/" className="inline-flex min-h-11 items-center gap-2 text-lg font-bold"><Activity aria-hidden="true" className="text-app-primary" />SnorksLife</Link><Link to="/case-study" className="inline-flex min-h-11 items-center text-sm font-semibold text-app-primary">Como o projeto foi construído →</Link></header>
      <div className="mt-8 max-w-2xl"><p className="text-sm font-semibold text-app-primary">DEMONSTRAÇÃO INTERATIVA</p><h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Conheça antes de criar sua conta.</h1><p className="mt-4 leading-7 text-app-muted">Todos os nomes, valores e atividades abaixo são fictícios. As interações ficam somente nesta página e são descartadas ao recarregar. Não há acesso a contas ou registros reais nesta demonstração.</p></div>
      <nav aria-label="Áreas da demonstração" className="my-6 flex flex-wrap gap-2">{[['routine', 'Minha rotina'], ['finance', 'Finanças'], ['review', 'Revisão semanal']].map(([id, label]) => <button key={id} aria-pressed={view === id} onClick={() => setView(id)} className={`min-h-11 rounded-xl border px-4 text-sm font-semibold ${view === id ? 'border-app-primary bg-app-primary-soft text-app-primary' : 'border-app-border bg-surface'}`}>{label}</button>)}</nav>
      {view === 'routine' && <Card className="p-5 sm:p-7"><h2 className="text-xl font-bold">Pequenos passos para hoje</h2><p role="status" className="mt-2 text-sm text-app-muted">{done.length} de {examples.length} atividades do exemplo concluídas.</p><div className="mt-5 space-y-3">{examples.map(item => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-app-border p-4"><div><h3 className="font-semibold">{item.name}</h3><p className="mt-1 text-sm text-app-muted">{item.detail}</p></div><button aria-pressed={done.includes(item.id)} aria-label={`${done.includes(item.id) ? 'Desfazer' : 'Concluir'}: ${item.name}`} onClick={() => setDone(current => current.includes(item.id) ? current.filter(id => id !== item.id) : [...current, item.id])} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-app-primary-soft px-4 font-semibold text-app-primary"><Check size={18} aria-hidden="true" />{done.includes(item.id) ? 'Desfazer' : 'Já fiz'}</button></div>)}</div><button onClick={() => setDone([])} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-app-muted"><RotateCcw size={16} aria-hidden="true" />Reiniciar exemplo</button></Card>}
      {view === 'finance' && <Card className="p-5 sm:p-7"><h2 className="text-xl font-bold">Finanças de exemplo</h2><p className="mt-2 text-sm text-app-muted">Valores ilustrativos, calculados em centavos.</p><p className="mt-6 text-sm text-app-muted">Resultado dos registros fictícios</p><p className="mt-2 text-3xl font-bold text-app-success">{money(transactions.reduce((sum, item) => sum + item.amount, 0))}</p><ul className="mt-5 divide-y divide-app-border">{transactions.map(item => <li key={item.title} className="flex flex-wrap justify-between gap-3 py-4"><span>{item.title}</span><strong>{money(item.amount)}</strong></li>)}</ul></Card>}
      {view === 'review' && <Card className="p-5 sm:p-7"><h2 className="text-xl font-bold">Uma revisão, sem nota sobre sua vida</h2><p className="mt-3 leading-7 text-app-muted">No produto, os relatórios usam os registros da própria conta. Aqui, o resumo acompanha apenas as atividades fictícias marcadas nesta demonstração.</p><dl className="mt-5 grid gap-4 sm:grid-cols-2"><div className="rounded-xl border border-app-border p-4"><dt className="text-sm text-app-muted">Atividades do exemplo concluídas</dt><dd className="mt-2 text-3xl font-bold">{done.length}</dd></div><div className="rounded-xl border border-app-border p-4"><dt className="text-sm text-app-muted">Resultado financeiro ilustrativo</dt><dd className="mt-2 text-3xl font-bold">{money(200000)}</dd></div></dl><p className="mt-4 text-sm text-app-muted">Este ambiente não executa o assistente, exportações, notificações nem gravações no banco. Para avaliar esses fluxos, use uma conta própria no beta.</p></Card>}
      <div className="mt-7 flex flex-wrap gap-4"><Link to="/register" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-app-primary px-5 font-semibold text-app-bg">Criar minha conta <ArrowRight size={18} aria-hidden="true" /></Link><Link to="/login" className="inline-flex min-h-12 items-center font-semibold text-app-primary">Abrir aplicativo</Link><Link to="/help" className="inline-flex min-h-12 items-center font-semibold text-app-primary">Ver ajuda e limitações</Link></div>
      <PublicFooter />
    </div>
  </main>
}
