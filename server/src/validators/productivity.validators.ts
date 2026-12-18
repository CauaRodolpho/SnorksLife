import { z } from 'zod'
export const focusInput=z.object({topic:z.string().trim().min(2).max(120),category:z.enum(['study','work','personal']),targetMinutes:z.number().int().min(1).max(480)})
export function elapsedSeconds(start:string|Date,end:string|Date){return Math.max(0,Math.floor((new Date(end).getTime()-new Date(start).getTime())/1000))}
