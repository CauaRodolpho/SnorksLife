import { describe, expect, it } from 'vitest'
import { resolveFollowup } from '../intelligence/memory/context.js'
describe('memória local',()=>{
  it('preserva o assunto da conversa sem reutilizar textos pessoais',()=>{
    expect(resolveFollowup('E no mês passado?', 'Quanto gastei este mês?')).toBe('Quanto gastei no mês passado?')
    expect(resolveFollowup('E nesta semana?', 'Quantos treinos fiz?')).toBe('Treinos nesta semana?')
  })
  it('não resolve uma conversa sem contexto e respeita um assunto novo',()=>{
    expect(resolveFollowup('E no mês passado?',null)).toBe('E no mês passado?')
    expect(resolveFollowup('E os meus treinos?', 'Quanto gastei?')).toBe('E os meus treinos?')
  })
})
