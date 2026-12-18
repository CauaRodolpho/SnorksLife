import { z } from 'zod'
export const planSchema=z.object({name:z.string().trim().min(2).max(100),weekday:z.number().int().min(0).max(6),exercises:z.array(z.string().trim().min(2).max(100)).min(1).max(50)})
const dateSchema=z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/).refine(s=>{const date=new Date(s+'T12:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===s},'Data inválida')
export const weightSchema=z.object({measuredOn:dateSchema,kilograms:z.number().finite().positive().max(1000)})
