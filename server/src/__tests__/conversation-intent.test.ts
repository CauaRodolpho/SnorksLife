import { describe,expect,it } from 'vitest'
import { conversationIntent, publicFollowup } from '../intelligence/orchestrator/conversation-intent.js'
describe('intent gate',()=>{
  it.each(['eai mn','eae mn','salve mn','oi','bom dia','valeu'])('recognizes social %s',q=>expect(conversationIntent(q).kind).toBe('public'))
  it.each(['ler','dinheiro','gosto de livros','eu tenho uma rotina','O que é dinheiro?','O que é saldo?','Explique React para Maria'])('does not infer private data %s',q=>expect(conversationIntent(q).kind).toBe('clarify'))
  it.each(['Qual é meu saldo?','Quanto gastei este mês?','Quais livros estou lendo?','Como foi minha semana no geral?','Recomende livros de ficção','agenda de hoje'])('allows explicit reads %s',q=>expect(conversationIntent(q).kind).toBe('personal'))
  it('projects followups without forwarding text',()=>{expect(publicFollowup('me dê um exemplo','O que é React?')).toMatchObject({kind:'public',prompt:{style:'example',topic:'React'}});expect(publicFollowup('me dê um exemplo','meu saldo é R$ 300')).toBeNull()})
  it('calculates without external provider',()=>expect(conversationIntent('quanto é 12 x 4')).toEqual({kind:'local',answer:'O resultado é 48.'}))
})
