import { describe,expect,it } from 'vitest'
import { automationInputSchema } from '../validators/automation.validators.js'

const base={
  name:'Rotina matinal',frequency:'daily' as const,daysOfWeek:[],hour:8,minute:0,
  timezone:'America/Sao_Paulo',isEnabled:true,
}

describe('automation validators',()=>{
  it('aceita criação recorrente de tarefa',()=>{
    const value={...base,actionType:'create_task',payload:{title:'Revisar hábitos',priority:'medium'}}
    expect(automationInputSchema.safeParse(value).success).toBe(true)
  })
  it('exige dia quando frequência é semanal',()=>{
    const value={...base,frequency:'weekly',actionType:'weekly_summary',payload:{title:'Resumo'}}
    expect(automationInputSchema.safeParse(value).success).toBe(false)
  })
  it('rejeita hora inválida',()=>{
    const value={...base,hour:25,actionType:'custom_reminder',payload:{title:'X',message:'Y'}}
    expect(automationInputSchema.safeParse(value).success).toBe(false)
  })
})
