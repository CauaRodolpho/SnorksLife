import { z } from 'zod'
const chartSchema=z.object({title:z.string().max(120),unit:z.enum(['BRL','min','count']),points:z.array(z.object({label:z.string().max(60),value:z.number().finite()})).min(1).max(12)})
export type AssistantChart=z.infer<typeof chartSchema>
const presentationSchema=z.object({paragraphs:z.array(z.string().max(15000)).max(30),chart:chartSchema.optional()})
export type AssistantPresentation=z.infer<typeof presentationSchema>
export function makePresentation(answer:string,chart?:AssistantChart):AssistantPresentation{
  return presentationSchema.parse({paragraphs:answer.split(/\n{2,}/).slice(0,30).map(p=>p.slice(0,15000)),...(chart?{chart}:{})})
}
export function readPresentation(value:string|null):AssistantPresentation|undefined{
  if(!value)return undefined
  try{const parsed=presentationSchema.safeParse(JSON.parse(value));return parsed.success?parsed.data:undefined}catch{return undefined}
}
