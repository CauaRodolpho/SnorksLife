import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarDays, ChartNoAxesCombined, CircleDollarSign, Dumbbell, Goal,
  LayoutDashboard, ListChecks, LoaderCircle, Salad, Search, Settings, Sparkles, X,
} from 'lucide-react'
import { useNavigate } from 'react-router'
import { globalSearch } from '@/features/search/search.service'
import type { SearchResult, SearchResultType } from '@/features/search/search.types'

const modules = [
  { label: 'Conhecer o app', keywords: 'ajuda guia começar exemplos', path: '/guide', icon: Sparkles },
  { label: 'Visão geral', keywords: 'dashboard inicio home', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Finanças', keywords: 'dinheiro receita despesa saldo', path: '/finance', icon: CircleDollarSign },
  { label: 'Treinos', keywords: 'academia exercício musculação', path: '/workouts', icon: Dumbbell },
  { label: 'Alimentação e água', keywords: 'alimentação refeição água calorias', path: '/nutrition', icon: Salad },
  { label: 'Hábitos', keywords: 'rotina consistência streak', path: '/habits', icon: ChartNoAxesCombined },
  { label: 'Tarefas', keywords: 'todo pendente prioridade', path: '/tasks', icon: ListChecks },
  { label: 'Metas', keywords: 'objetivo progresso', path: '/goals', icon: Goal },
  { label: 'Calendário', keywords: 'agenda evento compromisso', path: '/calendar', icon: CalendarDays },
  { label: 'Configurações', keywords: 'preferências tema conta', path: '/settings', icon: Settings },
]

const quickActions = [
  { label: 'Adicionar movimentação', hint: 'Financeiro', path: '/finance', icon: CircleDollarSign },
  { label: 'Registrar treino', hint: 'Treinos', path: '/workouts', icon: Dumbbell },
  { label: 'Registrar refeição', hint: 'Nutrição', path: '/nutrition', icon: Salad },
  { label: 'Criar hábito', hint: 'Hábitos', path: '/habits', icon: ChartNoAxesCombined },
  { label: 'Criar tarefa', hint: 'Tarefas', path: '/tasks', icon: ListChecks },
  { label: 'Criar meta', hint: 'Metas', path: '/goals', icon: Goal },
  { label: 'Criar evento', hint: 'Calendário', path: '/calendar', icon: CalendarDays },
]

const resultIcons: Record<SearchResultType, typeof Search> = {
  task: ListChecks, goal: Goal, workout: Dumbbell, event: CalendarDays,
  habit: ChartNoAxesCombined, transaction: CircleDollarSign, meal: Salad,
}

type PaletteItem = { key: string; label: string; subtitle?: string; path: string; icon: typeof Search; date?: string | null }

function formatDate(value?: string | null) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(date)
}

export function CommandPalette() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    const onKeyboard = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); setOpen((value) => !value)
      }
      if (event.key === 'Escape') setOpen(false)
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKeyboard)
    window.addEventListener('lifetracker:open-search', onOpen)
    return () => { window.removeEventListener('keydown', onKeyboard); window.removeEventListener('lifetracker:open-search', onOpen) }
  }, [])

  useEffect(() => {
    if (!open) return
    setSelected(0)
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [open])

  useEffect(() => {
    if (!open || query.trim().length < 2) { setResults([]); setLoading(false); return }
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setLoading(true)
      try {
        const data = await globalSearch(query.trim())
        if (!controller.signal.aborted) setResults(data.results)
      } catch {
        if (!controller.signal.aborted) setResults([])
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 220)
    return () => { controller.abort(); window.clearTimeout(timer) }
  }, [open, query])

  const items = useMemo<PaletteItem[]>(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return quickActions.map((item, index) => ({ key: `action-${index}`, label: item.label, subtitle: item.hint, path: item.path, icon: item.icon }))

    const local = modules
      .filter((item) => `${item.label} ${item.keywords}`.toLowerCase().includes(normalized))
      .map((item) => ({ key: `module-${item.path}`, label: item.label, subtitle: 'Abrir módulo', path: item.path, icon: item.icon }))

    const remote = results.map((item) => ({
      key: `${item.type}-${item.id}`, label: item.title, subtitle: item.subtitle, path: item.path,
      icon: resultIcons[item.type], date: item.date,
    }))
    return [...local, ...remote]
  }, [query, results])

  useEffect(() => { setSelected(0) }, [query, results])

  function choose(item: PaletteItem) {
    setOpen(false); setQuery(''); setResults([]); navigate(item.path)
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') { event.preventDefault(); setSelected((value) => Math.min(value + 1, Math.max(items.length - 1, 0))) }
    if (event.key === 'ArrowUp') { event.preventDefault(); setSelected((value) => Math.max(value - 1, 0)) }
    if (event.key === 'Enter' && items[selected]) { event.preventDefault(); choose(items[selected]) }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-black/50 px-3 pt-[10vh] backdrop-blur-sm sm:px-6" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <section className="w-full max-w-2xl overflow-hidden rounded-2xl border border-app-border bg-surface shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="command-palette-title">
        <div className="flex items-center gap-3 border-b border-app-border px-4 sm:px-5"><h2 id="command-palette-title" className="sr-only">Busca global</h2>
          {loading ? <LoaderCircle className="animate-spin text-app-muted" size={20} /> : <Search className="text-app-muted" size={20} />}
          <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKeyDown} className="h-14 min-w-0 flex-1 bg-transparent text-sm text-app-text outline-none placeholder:text-app-muted" placeholder="Buscar tarefas, metas, treinos, eventos..." aria-label="Buscar no LifeTracker" />
          <button onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-lg text-app-muted hover:bg-surface-muted" aria-label="Fechar busca"><X size={17} /></button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2" role="listbox" aria-label="Resultados da busca">
          {!query.trim() && <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-app-muted">Ações rápidas</p>}
          {query.trim() && items.length > 0 && <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-app-muted">Resultados</p>}

          {items.map((item, index) => {
            const Icon = item.icon
            const date = formatDate(item.date)
            return (
              <button key={item.key} onMouseEnter={() => setSelected(index)} onClick={() => choose(item)} role="option" aria-selected={selected === index} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${selected === index ? 'bg-app-primary-soft' : 'hover:bg-surface-muted'}`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-app-border bg-surface-muted text-app-muted"><Icon size={17} /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-app-text">{item.label}</span>{item.subtitle && <span className="block truncate text-xs text-app-muted">{item.subtitle}</span>}</span>
                {date && <span className="shrink-0 text-xs text-app-muted">{date}</span>}
              </button>
            )
          })}

          {query.trim().length === 1 && <div className="px-4 py-10 text-center text-sm text-app-muted">Digite pelo menos 2 caracteres para pesquisar seus dados.</div>}
          {query.trim().length >= 2 && !loading && items.length === 0 && <div className="px-4 py-10 text-center"><Sparkles className="mx-auto mb-3 text-app-muted" size={24} /><p className="text-sm font-medium text-app-text">Nenhum resultado encontrado</p><p className="mt-1 text-xs text-app-muted">Tente outro termo ou abra um módulo pelo menu lateral.</p></div>}
        </div>

        <footer className="hidden items-center gap-4 border-t border-app-border px-5 py-2.5 text-[11px] text-app-muted sm:flex">
          <span>↑↓ navegar</span><span>Enter abrir</span><span>Esc fechar</span><span className="ml-auto">Ctrl/⌘ + K</span>
        </footer>
      </section>
    </div>
  )
}
