import {describe,expect,it,vi} from 'vitest'
vi.mock('../config/prisma.js',()=>({prisma:{}}))
import {isPlanningRequest,prioritize} from '../intelligence/planning/plan.service.js'
describe('planejamento',()=>{
  it('prioriza atrasos e prioridade, sem modificar a lista original',()=>{
    const now=new Date('2026-12-20'),tasks=[{id:1,priority:'high',dueAt:null},{id:2,priority:'low',dueAt:new Date('2026-12-19')},{id:3,priority:'medium',dueAt:null}]
    expect(prioritize(tasks,now).map(t=>t.id)).toEqual([2,1,3])
    expect(tasks.map(t=>t.id)).toEqual([1,2,3])
    expect(isPlanningRequest('Planeje minha semana')).toBe(true)
  })
})
