import { Link } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import { Bot, Check, Copy, Plus, MessageSquare, ExternalLink, LoaderCircle, Send, Sparkles, Trash2, UserRound, X } from 'lucide-react'
import { useNavigate } from 'react-router'
import { AssistantBriefing } from '@/features/assistant/AssistantBriefing'
import { VoiceInput } from '@/features/assistant/VoiceInput'
import { AssistantChart } from '@/features/assistant/AssistantChart'
import { Card } from '@/components/ui/Card'
import { askAssistant, cancelAssistantAction, clearAssistantHistory, confirmAssistantAction, getAssistantHistory, getAssistantStatus, getAssistantConversations, getAssistantPreference, setAssistantPreference, type AssistantFocus, type AssistantConversation, type AssistantActionProposal, type AssistantEvidence, type AssistantHistoryMessage } from '@/features/assistant/assistant.service'

type ChatMessage = AssistantHistoryMessage & { suggestions?: string[]; source?: 'gemini-action'|'gemini-tools'|'gemini-router'|'deterministic'; confidence?: number; toolsUsed?: string[]; actionProposal?:AssistantActionProposal; actionState?:'pending'|'confirmed'|'cancelled' }

const starterQuestions = [
  'Sempre que eu ler 10 páginas, vou fazer 20 flexões',
  'Planeje minha semana',
  'Compare meus gastos deste mês com o mês passado.',
  'Quais livros estou lendo?',
  'Quanto tempo de foco registrei esta semana?',
  'Como começar no SnorksLife?',
  'Como usar os hábitos?',
  'Qual a diferença entre tarefas e metas?',
  'Quanto gastei este mês?',
  'Qual é meu saldo?',
  'Quantas vezes treinei este mês?',
  'O que tenho para hoje?',
  'Quais hábitos estão pendentes?',
  'Quais tarefas estão atrasadas?',
  'Como foi minha semana no geral?',
  'Crie uma tarefa para revisar meu portfólio amanhã.',
  'Registre R$ 50 de mercado como despesa hoje.',
  'Crie uma tarefa para treinar amanhã às 18h e coloque também no calendário.',
  'Toda segunda, quarta e sexta às 18h me lembre de treinar.',
]

export function AssistantPage(){
  const navigate=useNavigate()
  const [messages,setMessages]=useState<ChatMessage[]>([])
  const [conversationId,setConversationId]=useState('default')
  const [conversations,setConversations]=useState<AssistantConversation[]>([])
  const [useContext,setUseContext]=useState(true)
  const [allowGeminiText,setAllowGeminiText]=useState(false)
  const [focus,setFocus]=useState<AssistantFocus>('balanced')
  const [copied,setCopied]=useState<string|null>(null)
  const [question,setQuestion]=useState('')
  const [loading,setLoading]=useState(true)
  const [sending,setSending]=useState(false)
  const [error,setError]=useState('')
  const [aiStatus,setAiStatus]=useState<{enabled:boolean;provider:'gemini'|null;model:string|null;strategy:'local-first'}>({enabled:false,provider:null,model:null,strategy:'local-first'})
  const bottomRef=useRef<HTMLDivElement|null>(null)

  useEffect(()=>{
    void Promise.all([
      getAssistantHistory().then(r=>setMessages(r.messages)),
      getAssistantConversations().then(r=>setConversations(r.conversations)).catch(()=>undefined),
      getAssistantStatus().then(setAiStatus).catch(()=>undefined),
      getAssistantPreference().then(r=>setFocus(r.focus)).catch(()=>undefined),
    ]).catch((e:Error)=>setError(e.message)).finally(()=>setLoading(false))
  },[])
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},[messages,sending])

  async function switchConversation(id:string){
    if(sending||loading)return
    setLoading(true);setError('')
    try{const history=await getAssistantHistory(id);setConversationId(id);setMessages(history.messages);setQuestion('')}
    catch(e){setError(e instanceof Error?e.message:'Não foi possível abrir a conversa.')}
    finally{setLoading(false)}
  }
  function newConversation(){
    if(sending||loading)return
    setConversationId(crypto.randomUUID());setMessages([]);setQuestion('');setError('')
  }
  async function copyMessage(id:string,content:string){
    try{await navigator.clipboard.writeText(content);setCopied(id)}
    catch{setError('Não foi possível copiar. Selecione o texto manualmente.')}
  }
  async function refreshConversations(){try{setConversations((await getAssistantConversations()).conversations)}catch{/* chat remains available */}}
  async function submit(text=question){
    const value=text.trim()
    if(!value||sending)return
    setQuestion('');setError('');setSending(true)
    const tempId=`temp-${Date.now()}`
    setMessages(v=>[...v,{id:tempId,role:'user',content:value,evidence:[],createdAt:new Date().toISOString()}])
    try{
      const consent=allowGeminiText;setAllowGeminiText(false)
      const reply=await askAssistant(value,conversationId,useContext,consent)
      setMessages(v=>[...v,{id:reply.messageId,role:'assistant',content:reply.answer,intent:reply.intent,evidence:reply.evidence,createdAt:new Date().toISOString(),suggestions:reply.suggestions,source:reply.source,presentation:reply.presentation,confidence:reply.ai?.confidence,toolsUsed:reply.toolsUsed,actionProposal:reply.actionProposal,actionState:reply.actionProposal?'pending':undefined}]);void refreshConversations()
    }catch(e){
      setQuestion(value);setMessages(v=>v.filter(m=>m.id!==tempId));setError(e instanceof Error?e.message:'Não foi possível consultar o assistente.')
    }finally{setSending(false)}
  }

  async function confirmAction(messageId:string,proposal:AssistantActionProposal){
    setSending(true);setError('')
    try{
      const result=await confirmAssistantAction(proposal.id)
      setMessages(v=>v.map(m=>m.id===messageId?{...m,actionState:'confirmed',content:result.answer,evidence:result.evidence,presentation:undefined}:m))
      window.dispatchEvent(new Event('lifetracker:notifications-changed'))
    }catch(e){setError(e instanceof Error?e.message:'Não foi possível confirmar a ação.')}
    finally{setSending(false)}
  }

  async function cancelAction(messageId:string,proposal:AssistantActionProposal){
    setSending(true);setError('')
    try{
      await cancelAssistantAction(proposal.id)
      setMessages(v=>v.map(m=>m.id===messageId?{...m,actionState:'cancelled',content:'Ação cancelada. Nenhuma alteração foi feita.'}:m))
    }catch(e){setError(e instanceof Error?e.message:'Não foi possível cancelar a ação.')}
    finally{setSending(false)}
  }

  async function clear(){
    if(sending||!window.confirm('Limpar esta conversa? Propostas pendentes também serão canceladas.'))return
    try{await clearAssistantHistory(conversationId);setMessages([]);setError('');void refreshConversations()}catch(e){setError(e instanceof Error?e.message:'Não foi possível limpar o histórico.')}
  }

  if(loading)return <div className="py-16 text-center text-app-muted" role="status">Carregando assistente...</div>

  return <div className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-5xl flex-col gap-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-app-primary">Dados reais, respostas verificáveis</p><span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${aiStatus.enabled?'border-app-success/30 bg-app-success/10 text-app-success':'border-app-border bg-surface-muted text-app-muted'}`}>{aiStatus.enabled?`Gemini disponível • ${aiStatus.model}`:'Modo local'}</span></div><h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-app-text sm:text-3xl"><Sparkles className="text-app-primary"/>Assistente SnorksLife</h1><p className="mt-2 max-w-2xl text-sm text-app-muted">Peça uma explicação sobre o app, consulte seus registros ou solicite uma ação. Qualquer proposta de alteração precisa da sua confirmação.</p></div>
      {messages.length>0&&<button onClick={clear} className="flex items-center gap-2 self-start rounded-xl border border-app-border px-3 py-2 text-sm text-app-muted transition hover:bg-surface-muted hover:text-app-text"><Trash2 size={16}/>Limpar histórico</button>}
    </div>

    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-app-border bg-surface p-3">
      <button type="button" disabled={sending} onClick={newConversation} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-app-primary px-4 text-sm font-semibold text-white disabled:opacity-50"><Plus size={18}/>Nova conversa</button>
      <label className="flex min-w-0 flex-1 items-center gap-2 text-sm text-app-muted"><MessageSquare size={17} className="shrink-0"/><select aria-label="Selecionar conversa" className="min-h-11 min-w-0 flex-1 rounded-xl border border-app-border bg-surface px-3 text-app-text" disabled={sending} value={conversationId} onChange={e=>void switchConversation(e.target.value)}>{!conversations.some(c=>c.id===conversationId)&&<option value={conversationId}>{conversationId==='default'?'Conversa inicial':'Nova conversa'}</option>}{conversations.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
      <label className="flex min-h-11 items-center gap-2 text-sm text-app-muted"><input type="checkbox" checked={useContext} onChange={e=>setUseContext(e.target.checked)}/>Usar contexto desta conversa</label>
    </div>
    <label className="flex flex-wrap items-center gap-2 rounded-xl border border-app-border bg-surface p-3 text-sm text-app-muted">Foco do planejamento <select value={focus} disabled={sending} onChange={e=>{const value=e.target.value as AssistantFocus;void setAssistantPreference(value).then(r=>setFocus(r.focus)).catch(()=>setError('Não foi possível salvar o foco.'))}} className="min-h-10 rounded-lg border border-app-border bg-app-bg px-2 text-app-text"><option value="balanced">Equilibrado</option><option value="reading">Leitura</option><option value="fitness">Treinos</option><option value="study">Estudos</option><option value="organization">Organização</option></select></label>
    <Link to="/guide"  className="inline-flex min-h-11 items-center self-start rounded-xl border border-app-primary/30 bg-app-primary-soft px-4 text-sm font-semibold text-app-primary">Me apresente o app passo a passo →</Link>
    <AssistantBriefing/>
    <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div aria-live="polite" className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
        {messages.length===0&&<div className="mx-auto grid max-w-2xl place-items-center py-10 text-center">
          <div className="grid size-16 place-items-center rounded-3xl bg-app-primary-soft text-app-primary"><Bot size={30}/></div>
          <h2 className="mt-5 text-xl font-bold text-app-text">O que você quer entender?</h2>
          <p className="mt-2 text-sm text-app-muted">Comece por uma das perguntas abaixo ou escreva a sua.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">{starterQuestions.map(q=><button key={q} onClick={()=>void submit(q)} className="rounded-full border border-app-border bg-surface px-3.5 py-2 text-sm text-app-text transition hover:border-app-primary/50 hover:bg-app-primary-soft">{q}</button>)}</div>
        </div>}

        {messages.map(message=><div key={message.id} className={`flex gap-3 ${message.role==='user'?'justify-end':''}`}>
          {message.role==='assistant'&&<div className="grid size-9 shrink-0 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Bot size={18}/></div>}
          <div className={`min-w-0 max-w-[88%] break-words rounded-2xl px-4 py-3 ${message.role==='user'?'bg-app-primary text-white':'border border-app-border bg-surface-muted text-app-text'}`}>
            <div className="space-y-3">{(message.presentation?.paragraphs??[message.content]).map((paragraph,index)=><p key={index} className="whitespace-pre-wrap text-sm leading-6">{paragraph}</p>)}</div>
            {message.presentation?.chart&&<AssistantChart chart={message.presentation.chart}/>}
            {message.role==='assistant'&&<button type="button" onClick={()=>void copyMessage(message.id,message.content)} className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs text-app-muted hover:bg-surface" aria-label="Copiar resposta"><Copy size={14}/>{copied===message.id?'Copiado':'Copiar'}</button>}{message.role==='assistant'&&message.source&&<div className="mt-2">
              <p className="text-[10px] text-app-muted">{message.source==='gemini-action'?'Gemini interpretou a ação para revisão':message.actionProposal?'Ação preparada localmente para revisão':message.source==='gemini-tools'?'Gemini priorizou ferramentas seguras':message.source==='gemini-router'?`Gemini usado no fallback${message.confidence?` • ${Math.round(message.confidence*100)}%`:''}`:'Interpretado localmente • custo de IA zero'} • resposta calculada pelo backend</p>
              {message.toolsUsed&&message.toolsUsed.length>0&&<div className="mt-2 flex flex-wrap gap-1">{message.toolsUsed.map(tool=><span key={tool} className="rounded-full border border-app-border bg-surface px-2 py-0.5 text-[9px] text-app-muted">{tool.replace('get_','').replace('_summary','').replaceAll('_',' ')}</span>)}</div>}
            </div>}
            {message.role==='assistant'&&message.actionProposal&&<div className="mt-4 rounded-2xl border border-app-primary/30 bg-app-primary-soft/50 p-4">
              <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-app-primary">Pré-visualização</p><h3 className="mt-1 font-bold text-app-text">{message.actionProposal.title}</h3><p className="mt-1 text-sm text-app-muted">{message.actionProposal.description}</p></div></div>
              <div className="mt-3 space-y-3">{message.actionProposal.items.map((item,index)=><div key={`${item.actionType}-${index}`} className="rounded-2xl border border-app-border bg-surface p-3">
                {(message.actionProposal?.items.length ?? 0)>1&&<p className="text-[10px] font-semibold uppercase tracking-wide text-app-primary">Ação {index+1}</p>}
                <p className="mt-1 text-sm font-bold text-app-text">{item.title}</p>
                <p className="mt-1 text-xs text-app-muted">{item.description}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">{item.fields.map(field=><div key={`${index}-${field.label}`} className="rounded-xl border border-app-border bg-app-bg px-3 py-2"><p className="text-[10px] uppercase tracking-wide text-app-muted">{field.label}</p><p className="mt-0.5 text-sm font-semibold text-app-text">{field.value}</p></div>)}</div>
              </div>)}</div>
              {message.actionState==='pending'?<div className="mt-4 flex flex-wrap gap-2"><button disabled={sending} onClick={()=>void confirmAction(message.id,message.actionProposal!)} className="flex items-center gap-2 rounded-xl bg-app-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"><Check size={16}/>Confirmar</button><button disabled={sending} onClick={()=>void cancelAction(message.id,message.actionProposal!)} className="flex items-center gap-2 rounded-xl border border-app-border bg-surface px-4 py-2 text-sm font-semibold text-app-muted disabled:opacity-50"><X size={16}/>Cancelar</button></div>:<p className="mt-4 text-xs font-semibold text-app-muted">{message.actionState==='confirmed'?'Ação confirmada e executada.':'Ação cancelada.'}</p>}
              <p className="mt-3 text-[10px] text-app-muted">Esta proposta expira em 15 minutos e só é gravada após sua confirmação.</p>
            </div>}
            {message.role==='assistant'&&message.evidence?.length>0&&<div className="mt-4 grid gap-2 sm:grid-cols-2">
              {message.evidence.map((item:AssistantEvidence,index)=><button key={`${item.label}-${index}`} disabled={!item.path} onClick={()=>item.path&&navigate(item.path)} className="flex items-center justify-between gap-3 rounded-xl border border-app-border bg-surface px-3 py-2 text-left disabled:cursor-default">
                <div><p className="text-[11px] uppercase tracking-wide text-app-muted">{item.label}</p><p className="mt-0.5 text-sm font-semibold text-app-text">{item.value}</p></div>{item.path&&<ExternalLink size={14} className="text-app-muted"/>}
              </button>)}
            </div>}
            {message.role==='assistant'&&message.suggestions&&message.suggestions.length>0&&<div className="mt-4 flex flex-wrap gap-2">{message.suggestions.map(q=><button key={q} onClick={()=>void submit(q)} className="rounded-full border border-app-border bg-surface px-3 py-1.5 text-xs text-app-muted transition hover:text-app-text">{q}</button>)}</div>}
          </div>
          {message.role==='user'&&<div className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-muted text-app-muted"><UserRound size={18}/></div>}
        </div>)}

        {sending&&<div className="flex gap-3"><div className="grid size-9 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Bot size={18}/></div><div className="flex items-center gap-2 rounded-2xl border border-app-border bg-surface-muted px-4 py-3 text-sm text-app-muted"><LoaderCircle size={16} className="animate-spin"/>Consultando seus dados...</div></div>}
        <div ref={bottomRef}/>
      </div>

      {error&&<div className="mx-4 mb-2 rounded-xl border border-app-danger/30 bg-app-danger/10 px-4 py-3 text-sm text-app-danger sm:mx-6">{error}</div>}

      <form onSubmit={(e)=>{e.preventDefault();void submit()}} className="border-t border-app-border bg-surface p-3 sm:p-4">
        <div className="flex items-end gap-2 rounded-2xl border border-app-border bg-app-bg p-2 focus-within:border-app-primary/60">
          <textarea aria-label="Mensagem para o assistente" rows={1} value={question} onChange={e=>setQuestion(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void submit()}}} maxLength={500} placeholder="Pergunte sobre suas finanças, treinos, tarefas..." className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-app-text outline-none placeholder:text-app-muted"/>
          <VoiceInput key={conversationId} disabled={sending} onTranscript={text=>setQuestion(current=>((current.trim()?current.trim()+' ':'')+text).slice(0,500))}/>
          <button disabled={sending||!question.trim()} className="grid size-11 shrink-0 place-items-center rounded-xl bg-app-primary text-white transition disabled:opacity-40" aria-label="Enviar pergunta"><Send size={18}/></button>
        </div>
        {aiStatus.enabled&&<label className="mt-2 flex items-start gap-2 text-xs text-app-muted"><input type="checkbox" checked={allowGeminiText} disabled={sending} onChange={e=>setAllowGeminiText(e.target.checked)}/>Autorizar Gemini a interpretar apenas a próxima mensagem se o motor local não entender. O texto poderá ser processado externamente; evite dados sensíveis.</label>}
        <p className="mt-2 px-1 text-[11px] text-app-muted">Consultas usam seus registros reais. Ações de escrita exigem pré-visualização e confirmação explícita antes de alterar o banco.</p>
      </form>
    </Card>
  </div>
}

