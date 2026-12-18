import { http } from '@/services/http'
export type Budget={id:string;month:string;category:string;limitCents:number;spentCents:number}
export type Recurring={id:string;name:string;category:string;type:'income'|'expense';amountCents:number;day:number;posted:boolean}
export type Savings={id:string;name:string;targetCents:number;savedCents:number}
export type PlanData={budgets:Budget[];recurring:Recurring[];goals:Savings[]}
export const readPlan=(month:string)=>http<PlanData>('/finance-planning?month='+encodeURIComponent(month))
export const writePlan=(path:string,body:unknown,method='POST')=>http<unknown>('/finance-planning/'+path,{method,body:JSON.stringify(body)})
export const deletePlan=(path:string)=>http<void>('/finance-planning/'+path,{method:'DELETE'})
export function parseCents(value:string){if(!/^\d+(?:[.,]\d{1,2})?$/.test(value.trim()))throw new Error('Informe um valor com até duas casas decimais.');const [whole,fraction='']=value.trim().replace(',','.').split('.');const cents=Number(whole)*100+Number(fraction.padEnd(2,'0'));if(!Number.isSafeInteger(cents)||cents>2000000000)throw new Error('Valor fora do limite.');return cents}
