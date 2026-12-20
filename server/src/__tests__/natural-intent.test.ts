import {describe,it,expect} from 'vitest'
import {parseReadingRule,isConditionalRequest,ruleProgress,canonicalAction,resolveConditionalFollowup} from '../intelligence/intent/intent.js'
describe('intenção condicional',()=>{
  it.each([
    'quero que voce monte um noegocio para min quando eu ler 10 pagian eu vou fazer 20 flexão',
    'Sempre que eu ler 10 páginas, vou fazer 20 flexões',
    'A cada dez páginas lidas, crie uma tarefa para 20 flexões',
  ])('interpreta %s',q=>expect(parseReadingRule(q)).toEqual({pages:10,taskTitle:'20 flexões'}))
  it('não confunde consulta de biblioteca',()=>expect(isConditionalRequest('Quais livros estou lendo?')).toBe(false))
  it('não executa negação, condição incompleta ou quantidade inválida',()=>{
    expect(parseReadingRule('Quando eu ler 10 páginas, não vou fazer 20 flexões')).toBeNull()
    expect(parseReadingRule('Quando eu ler 0 páginas, vou fazer 20 flexões')).toBeNull()
    expect(parseReadingRule('Quando eu ler páginas, vou fazer flexões')).toBeNull()
  })
  it('mantém saldo do gatilho, incluindo múltiplos ciclos',()=>{
    expect(ruleProgress(8,5,10)).toEqual({cycles:1,remainder:3})
    expect(ruleProgress(3,28,10)).toEqual({cycles:3,remainder:1})
  })
  it('completa atividade pedida na conversa, sem inventar a quantidade',()=>{
    expect(parseReadingRule(resolveConditionalFollowup('20 flexões','Quando eu ler 10 páginas'))).toEqual({pages:10,taskTitle:'20 flexões'})
    expect(resolveConditionalFollowup('20 flexões','Qual é meu saldo?')).toBe('20 flexões')
  })
  it('preserva consulta à agenda',()=>expect(canonicalAction('agenda de hoje')).toBe('agenda de hoje'))
  it('aceita linguagem informal para ações existentes',()=>expect(canonicalAction('quero que vc crie uma tarefa para estudar')).toBe('crie uma tarefa para estudar'))
})
