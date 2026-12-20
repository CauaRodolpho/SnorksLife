import { describe, expect, it, vi } from 'vitest'
vi.mock('../config/prisma.js',()=>({prisma:{}}))
import { summarizeSets } from '../intelligence/agents/fitness.agent.js'
describe('fitness',()=>{
  it('ignora séries pendentes e não presume carga ausente',()=>expect(summarizeSets([{completed:true,reps:10,weightKg:20},{completed:false,reps:15,weightKg:100},{completed:true,reps:5,weightKg:null}])).toEqual({completed:2,reps:15,volume:200}))
})
