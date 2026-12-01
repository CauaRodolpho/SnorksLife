import { z } from 'zod'

const taskPayload = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  priority: z.enum(['low','medium','high']).default('medium'),
})

const weeklySummaryPayload = z.object({
  title: z.string().trim().min(1).max(120).default('Resumo semanal do LifeTracker'),
})
const habitReminderPayload = z.object({
  habitName: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(240).optional(),
})
const customReminderPayload = z.object({
  title: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(240),
  actionPath: z.string().trim().max(120).regex(/^\/(?!\/)[a-zA-Z0-9/_?=&-]*$/,'Use uma rota interna.').optional().default('/dashboard'),
})

export const automationInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  actionType: z.enum(['create_task','weekly_summary','habit_reminder','custom_reminder']),
  frequency: z.enum(['daily','weekly']),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).max(7).default([]),
  hour: z.number().int().min(0).max(23),
  minute: z.number().int().min(0).max(59).default(0),
  timezone: z.string().trim().min(2).max(80).refine(value=>{try{new Intl.DateTimeFormat('pt-BR',{timeZone:value});return true}catch{return false}},'Fuso horário inválido.').default('America/Sao_Paulo'),
  isEnabled: z.boolean().default(true),
  payload: z.record(z.string(), z.unknown()),
}).superRefine((value, ctx)=>{
  if(value.frequency==='weekly' && value.daysOfWeek.length===0){
    ctx.addIssue({code:'custom',path:['daysOfWeek'],message:'Escolha pelo menos um dia da semana.'})
  }
  const result=value.actionType==='create_task'
    ? taskPayload.safeParse(value.payload)
    : value.actionType==='weekly_summary'
      ? weeklySummaryPayload.safeParse(value.payload)
      : value.actionType==='habit_reminder'
        ? habitReminderPayload.safeParse(value.payload)
        : customReminderPayload.safeParse(value.payload)
  if(!result.success){
    ctx.addIssue({code:'custom',path:['payload'],message:result.error.issues[0]?.message??'Configuração inválida.'})
  }
})

export function normalizeAutomationPayload(actionType:'create_task'|'weekly_summary'|'habit_reminder'|'custom_reminder', payload:Record<string,unknown>){
  if(actionType==='create_task') return taskPayload.parse(payload)
  if(actionType==='weekly_summary') return weeklySummaryPayload.parse(payload)
  if(actionType==='habit_reminder') return habitReminderPayload.parse(payload)
  return customReminderPayload.parse(payload)
}
