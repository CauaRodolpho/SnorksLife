import {describe,expect,it,vi} from 'vitest'
vi.mock('../config/prisma.js',()=>({prisma:{}}))
import {focusMinutes} from '../intelligence/agents/productivity.agent.js'
describe('tempo de foco',()=>{
  it('recorta intervalos e não conta sobreposição ou sessão aberta duas vezes',()=>{
    const d=(s:string)=>new Date('2026-12-19T'+s+'Z')
    expect(focusMinutes([{startedAt:d('09:00:00'),endedAt:d('10:30:00')},{startedAt:d('10:15:00'),endedAt:d('11:00:00')},{startedAt:d('11:00:00'),endedAt:null}],d('10:00:00'),d('12:00:00'))).toBe(60)
  })
})
