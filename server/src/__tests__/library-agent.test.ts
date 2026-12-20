import { describe,expect,it,vi } from 'vitest'
vi.mock('../config/prisma.js',()=>({prisma:{}}))
import { readingStats } from '../intelligence/agents/library.agent.js'
describe('biblioteca',()=>{
  it('não atribui progresso ou tempo a uma estante vazia',()=>expect(readingStats([])).toEqual({saved:0,finished:0,inProgress:0,minutes:0}))
  it('usa progresso e segundos registrados',()=>expect(readingStats([{progress:100,readingSeconds:60},{progress:50,readingSeconds:120}])).toEqual({saved:2,finished:1,inProgress:1,minutes:3}))
})
