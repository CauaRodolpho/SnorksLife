import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Bot, ArrowLeft } from 'lucide-react'
import { appGuide } from '@/features/getting-started/app-guide'
import { habitSuggestions, taskSuggestions, goalSuggestions } from '@/features/getting-started/suggestions'
import { getOnboarding } from '@/features/onboarding/onboarding.service'

const interests = [
  { id: 'habits', title: 'Minha rotina', path: '/habits', explanation: 'Hábitos são atividades a repetir; tarefas são coisas a concluir. Comece com algo pequeno e marque apenas o que cumprir.', suggestions: [...habitSuggestions.map(item => ({ ...item, path: '/habits' })), ...taskSuggestions.filter(item => item.id === 'plan-week').map(item => ({ ...item, path: '/tasks' }))] },
  { id: 'finance', title: 'Meu dinheiro', path: '/finance', explanation: 'Em Finanças, registre entradas e saídas reais. Você pode começar revisando seus gastos ou definindo uma meta para sua reserva.', suggestions: [...taskSuggestions.filter(item => item.id === 'review-expenses').map(item => ({ ...item, path: '/tasks' })), ...goalSuggestions.filter(item => item.id === 'reserve').map(item => ({ ...item, path: '/goals' }))] },
  { id: 'nutrition', title: 'Alimentação e água', path: '/nutrition', explanation: 'Registre refeições e água consumida em Alimentação e água. Para lembrar de beber água na rotina, você pode criar um hábito. Quantidade e objetivo são escolhas suas.', suggestions: habitSuggestions.filter(item => item.id === 'water').map(item => ({ ...item, path: '/habits' })) },
  { id: 'workouts', title: 'Meus treinos', path: '/workouts', explanation: 'Use um hábito para acompanhar a frequência de treinos e a tela Treinos para registrar sessões realizadas. Uma sugestão não representa um treino já feito.', suggestions: habitSuggestions.filter(item => item.id === 'training').map(item => ({ ...item, path: '/habits' })) },
] as const

export function GuidePage() {
  const [interest, setInterest] = useState('')
  const [preferred, setPreferred] = useState<string[]>([])
  const [chosen, setChosen] = useState('')
  const topic = interests.find(item => item.id === interest)
  const suggestion = topic?.suggestions.find(item => item.id === chosen)
  useEffect(() => { let active = true; void getOnboarding().then(({ onboarding }) => { if (active) setPreferred(onboarding.areas) }).catch(() => undefined); return () => { active = false } }, [])
  return <div className="mx-auto max-w-4xl space-y-6">
    <header><p className="text-sm font-semibold text-app-primary">Boas-vindas</p><h1 className="mt-1 text-2xl font-bold">Conhecer o app</h1><p className="mt-2 text-sm leading-6 text-app-muted">Uma apresentação guiada pelo assistente. Não precisa de IA externa e pode ser refeita a qualquer momento.</p></header>
    <section aria-label="Apresentação guiada" className="space-y-5 rounded-2xl border border-app-border bg-surface p-5 sm:p-6">
      <div className="flex gap-3"><Bot size={28} className="shrink-0 text-app-primary"/><div><h2 className="font-semibold">Olá! Vamos começar com o que importa para você?</h2><p className="mt-2 text-sm leading-6 text-app-muted">O LifeTracker ajuda a organizar sua rotina e acompanhar o que você registra. Escolha uma área para eu apresentar um exemplo. Nenhum dado será criado agora.</p></div></div>
      <p className="text-xs font-semibold text-app-primary">{suggestion ? 'PASSO 3 DE 3 · REVISAR' : topic ? 'PASSO 2 DE 3 · EXPERIMENTAR' : 'PASSO 1 DE 3 · ESCOLHER'}</p>
      <div className="grid gap-3 sm:grid-cols-2">{interests.map(item => <button key={item.id} aria-pressed={interest === item.id} onClick={() => { setInterest(item.id); setChosen('') }} className={`min-h-14 rounded-xl border p-4 text-left text-sm font-semibold ${interest === item.id ? 'border-app-primary bg-app-primary-soft' : 'border-app-border hover:bg-surface-muted'}`}>{item.title}{preferred.includes(item.id) && <span className="mt-1 block text-xs font-normal text-app-muted">Você escolheu esta área na apresentação inicial</span>}</button>)}</div>
      {topic && <div aria-live="polite" className="space-y-4 border-t border-app-border pt-5"><p className="text-sm leading-6">{topic.explanation}</p><h3 className="font-semibold">Quer experimentar uma sugestão?</h3><div className="grid gap-3 sm:grid-cols-2">{topic.suggestions.map(item => <button key={item.id} aria-pressed={chosen === item.id} onClick={() => setChosen(item.id)} className={`min-h-20 rounded-xl border p-4 text-left ${chosen === item.id ? 'border-app-primary bg-app-primary-soft' : 'border-app-border'}`}><span className="text-sm font-semibold">{item.title}</span><span className="mt-2 block text-xs leading-5 text-app-muted">{item.detail}</span></button>)}</div>
        {suggestion && <div className="rounded-xl bg-surface-muted p-4"><h3 className="font-semibold">Vamos revisar antes de salvar</h3><p className="mt-2 text-sm leading-6 text-app-muted">Vou abrir um formulário com “{suggestion.title}”. Você poderá alterar todos os campos, criar do zero ou cancelar. Só o botão de salvar do formulário cria o registro.</p><Link to={`${suggestion.path}?suggestion=${suggestion.id}`} className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-app-primary px-4 text-sm font-semibold text-white">Usar sugestão e editar</Link></div>}
        <Link to={topic.path} className="inline-flex min-h-11 items-center text-sm font-semibold text-app-primary">Ir para {appGuide.find(item => item.path === topic.path)?.name} e criar do zero →</Link>
      </div>}
      <div className="flex flex-wrap justify-between gap-3 border-t border-app-border pt-4"><Link to="/dashboard" className="inline-flex min-h-11 items-center gap-2 text-sm text-app-muted"><ArrowLeft size={16}/>Pular e ir para o início</Link><Link to="/assistant" className="inline-flex min-h-11 items-center text-sm font-semibold text-app-primary">Tenho outra dúvida →</Link></div>
    </section>
    <section><h2 className="mb-3 text-lg font-semibold">Para que serve cada área?</h2><div className="grid gap-3 sm:grid-cols-2">{appGuide.map(item => <details key={item.path} className="rounded-xl border border-app-border bg-surface p-4"><summary className="cursor-pointer text-sm font-semibold">{item.name}</summary><p className="mt-3 text-sm leading-6 text-app-muted">{item.description} {item.example}</p><Link to={item.path} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-app-primary">Abrir {item.name} →</Link></details>)}</div></section>
  </div>
}
