import { isGlobalOverview, normalizeQuestion, projectSafeQuery } from '../context/safe-query.js'

export const publicTopics = ['React','JavaScript','TypeScript','Python','SQL','programação','HTML','CSS','Git','Docker','inteligência artificial','matemática','história','astronomia','ciência','filosofia','literatura','produtividade','educação financeira','hábitos','leitura'] as const
export const publicStyles = ['greeting','thanks','farewell','explain','example','learn'] as const
export type PublicPrompt = { style: typeof publicStyles[number]; topic: typeof publicTopics[number] | null }
export type ConversationIntent = { kind:'public'; prompt:PublicPrompt; fallback:string } | { kind:'local'; answer:string } | { kind:'personal' } | { kind:'clarify' }

const topicMap = new Map(publicTopics.map(topic=>[normalizeQuestion(topic),topic]))
export function conversationIntent(input:string):ConversationIntent {
  const q=normalizeQuestion(input).replace(/[?!.,]+$/,'').trim()
  const social=q.replace(/\s+(?:mn|mano|irmao|bro|cara|chat|amigo|meu mano|genio)$/,'')
  if (/^(?:oi+|ola|opa|salve|e\s*a+i+|e\s*a+e+|fala|fala ai|bom dia|boa tarde|boa noite|tudo bem|beleza|suave|como (?:voce esta|vai)|como voce ta|e\s*a+i+\s+(?:mn|mano)\s+tudo bem)$/.test(social)) {
    return {kind:'public',prompt:{style:'greeting',topic:null},fallback:'Salve, mano! Tudo certo? Como posso te ajudar hoje?'}
  }
  if (/^(?:obrigad[oa]|valeu|vlw|brigado|tmj|tamo junto)$/.test(social)) return {kind:'public',prompt:{style:'thanks',topic:null},fallback:'Tamo junto! Se precisar, é só chamar.'}
  if (/^(?:tchau|ate mais|falou|flw)$/.test(social)) return {kind:'public',prompt:{style:'farewell',topic:null},fallback:'Até mais! Volte quando quiser.'}
  const math=q.match(/^(?:quanto (?:e|da)\s+)?(-?\d{1,8}(?:[.,]\d{1,6})?)\s*([+*/x×÷-])\s*(-?\d{1,8}(?:[.,]\d{1,6})?)$/)
  if(math){
    const a=Number(math[1]!.replace(',','.')),b=Number(math[3]!.replace(',','.')),op=math[2]
    const result=op==='+'?a+b:op==='-'?a-b:op==='/'||op==='÷'?a/b:a*b
    return {kind:'local',answer:Number.isFinite(result)?'O resultado é '+result.toLocaleString('pt-BR',{maximumFractionDigits:10})+'.':'Não é possível dividir por zero.'}
  }
  // Only public, fixed topics can leave the server. Never forward the input.
  const publicMatch=q.match(/^(o que e|explique|me explique|como funciona|como aprender|me de um exemplo de|de um exemplo de|quero aprender)\s+(?:(?:o|a|sobre)\s+)?(.+)$/)
  if(publicMatch){
    const topic=topicMap.get(publicMatch[2]!)
    if(topic){
      const style=publicMatch[1]!.includes('exemplo')?'example':publicMatch[1]!.includes('aprender')?'learn':'explain'
      return {kind:'public',prompt:{style,topic},fallback:'Não consegui consultar o Gemini agora. Você pode tentar novamente em instantes.'}
    }
    return {kind:'clarify'}
  }
  const domains=projectSafeQuery(input).domains
  const negated=/\b(?:nao (?:quero|consulte|mostre|liste)|sem consultar)\b/.test(q)
  if(negated)return {kind:'clarify'}
  const explicitQuery=/\b(?:quanto|quantos|quantas|qual|quais|resumo|relatorio|mostre|consulte|liste|como (?:foi|esta|estao|ando|andam|estou)|me (?:diga|diz)|recomende|sugira|indique|analise|compare|comparar|visao geral|o que tenho|o que falta)\b/.test(q)
  const personalMarker=/\b(?:meu|minha|meus|minhas|gastei|recebi|treinei|estudei|registrei|estou lendo|hoje|semana|mes|ontem|atrasadas?|pendentes?|cadastrados?|saldo|estante)\b/.test(q)
  const directDashboard=/^(?:resumo|visao geral|agenda|tarefas|livros|habitos|financas|treinos|nutricao|produtividade)\s+(?:de |do |da |para )?(?:hoje|esta semana|esse mes|este mes|semana|mes|ontem)$/.test(q)
  if(isGlobalOverview(input)||directDashboard||(domains.length>0&&explicitQuery&&(personalMarker||/^(?:resumo|relatorio|mostre|consulte|liste|recomende|sugira|indique|analise)\b/.test(q))))return {kind:'personal'}
  if (/^(?:me (?:diz|diga) )?como (?:andam|estao) (?:as |minhas )?contas$/.test(q))return {kind:'personal'}
  return {kind:'clarify'}
}

export function isPublicFollowup(input:string){
  return /^(?:(?:me )?d[eê]|mostre|manda) (?:um )?exemplo[?.!]*$/i.test(input.trim())||/^(?:pode explicar melhor|explique melhor|quero aprender mais)[?.!]*$/i.test(input.trim())
}
export function publicFollowup(input:string,prior:string|null):ConversationIntent|null{
  if(!prior||!isPublicFollowup(input))return null
  const intent=conversationIntent(prior)
  if(intent.kind!=='public'||!intent.prompt.topic)return null
  const style=/exemplo/i.test(input)?'example':'explain'
  return {...intent,prompt:{style,topic:intent.prompt.topic}}
}
