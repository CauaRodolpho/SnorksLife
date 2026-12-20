import { describe, expect, it, vi } from 'vitest'
vi.mock('../config/prisma.js',()=>({prisma:{}}))
import { financeTotals } from '../intelligence/agents/finance.agent.js'
import { queryPeriod } from '../intelligence/context/period.js'
describe('finance agent',()=>{
  it('calcula centavos sem misturar receita com despesa',()=>expect(financeTotals([{type:'income',amountCents:1000,category:null},{type:'expense',amountCents:350,category:'Mercado'}])).toEqual({income:1000,expense:350,net:650,categories:[['Mercado',350]]}))
  it('interpreta 30 dias sem truncar no mês atual',()=>{
    const p=queryPeriod('últimos 30 dias',new Date('2026-12-19T23:00:00Z'))
    expect(p.start.toISOString()).toBe('2026-11-20T03:00:00.000Z')
    expect(p.label).toBe('últimos 30 dias')
  })
  it('separa mês anterior e atual no fuso de São Paulo',()=>{
    const p=queryPeriod('mês passado',new Date('2026-12-19T23:00:00Z'))
    expect(p.start.toISOString()).toBe('2026-11-01T03:00:00.000Z')
    expect(p.end.toISOString()).toBe('2026-12-01T03:00:00.000Z')
    expect(p.month).toBe('2026-11')
  })
})
