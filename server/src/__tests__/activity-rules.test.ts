import {describe,expect,it} from 'vitest'
import {completeRule,advance,parseRule,workoutCounts} from '../intelligence/rules/engine.js'
describe('activity rules',()=>{
  it('resolves a missing reward only for a valid condition',()=>{
    expect(completeRule('A cada 30 flexões','guardar 10 reais')?.reward).toEqual({kind:'save',cents:1000})
    expect(completeRule('Quando eu treinar 2 horas','guardar 10 reais')).toBeNull()
  })
  it('recognizes the informal request',()=>{
    expect(parseRule('quero que voce crie uma atividade para min a cada vez q eu fazer 30 flexão eu vou colocar 10 reais no cofrinho')).toEqual({conditions:[{metric:'pushup',target:30}],reward:{kind:'save',cents:1000}})
  })
  it('combines conditions without dropping overflow',()=>{
    const d=parseRule('Quando eu fizer 30 flexões e ler 10 páginas, guardar R$ 10,50')!
    expect(d.reward).toEqual({kind:'save',cents:1050})
    const a=advance(d,{}, {pushup:65})
    expect(a.cycles).toBe(0)
    expect(advance(d,a.progress,{pages:23})).toEqual({cycles:2,progress:{pushup:5,pages:3}})
  })
  it('supports work and tasks',()=>expect(parseRule('Quando eu estudar 2 horas, crie uma tarefa para descansar')).toEqual({conditions:[{metric:'study',target:120}],reward:{kind:'task',title:'descansar'}}))
  it('counts only completed sets of supported exercises',()=>expect(workoutCounts([{name:'Flexão de braços',sets:[{completed:true,reps:20},{completed:false,reps:10}]},{name:'Flexão de joelho',sets:[{completed:true,reps:50}]}])).toEqual({pushup:20}))
  it.each(['não quero guardar a cada 30 flexões guardar 10 reais','a cada 0 flexões guardar 10 reais','quando fizer 30 flexões guardar -10 reais','a cada 30 flexões guardar 10 reais ou 20 reais','a cada 30 flexões guardar 0 reais','a cada 30 flexões guardar 10 reais e apagar tarefas'])('rejects %s',q=>expect(parseRule(q)).toBeNull())
})
it.each([
 ['Quando eu receber o salário, guardar 20%','percent'],
 ['Ao terminar um livro, recomende outro','recommend'],
 ['Quando eu completar uma meta, crie outra meta chamada estudar SQL','goal'],
] as const)('supports %s',(text,kind)=>expect(parseRule(text)?.reward.kind).toBe(kind))
