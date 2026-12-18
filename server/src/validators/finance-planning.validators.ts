import { z } from 'zod'
export const monthSchema=z.string().regex(/^(20\d{2})-(0[1-9]|1[0-2])$/)
const cents=z.number().int().min(1).max(2000000000)
const category=z.string().trim().min(1).max(100).transform(v=>v.toLocaleLowerCase('pt-BR'))
const name=z.string().trim().min(2).max(100)
export const budgetSchema=z.object({month:monthSchema,category,limitCents:cents})
export const recurringSchema=z.object({name,category,type:z.enum(['income','expense']),amountCents:cents,day:z.number().int().min(1).max(31)})
export const savingsSchema=z.object({name,targetCents:cents,savedCents:z.number().int().min(0).max(2000000000)})
export function monthRange(month:string){const [year,m]=monthSchema.parse(month).split('-').map(Number);return {start:new Date(Date.UTC(year,m-1,1)),end:new Date(Date.UTC(year,m,1))}}
export function scheduledDate(month:string,day:number){const {start,end}=monthRange(month);const last=new Date(end.getTime()-86400000).getUTCDate();return new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth(),Math.min(day,last),12))}
