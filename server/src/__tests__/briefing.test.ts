import {describe,expect,it,vi} from 'vitest'
vi.mock('../config/prisma.js',()=>({prisma:{}}))
import {buildBriefing} from '../intelligence/insights/briefing.service.js'
describe('briefing',()=>{
  it('não inventa alertas ou atividades sem registros',()=>{
    const items=buildBriefing({overdue:0,events:0,reading:0,completed:0,workouts:0,expenses:0})
    expect(items.map(item=>item.id)).toEqual(['completed','finance'])
    expect(items[0]?.description).toContain('0 tarefa(s)')
  })
})
