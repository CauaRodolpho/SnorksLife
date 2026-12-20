import { normalizeQuestion } from './safe-query.js'
export type Period = { start:Date; end:Date; label:string; month:string }
const zone = 'America/Sao_Paulo'
function dayParts(now: Date) {
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
  const get=(name:string)=>Number(parts.find(p=>p.type===name)?.value)
  return {year:get('year'),month:get('month'),day:get('day')}
}
function boundary(y:number,m:number,d:number) {
  const base=Date.UTC(y,m-1,d)
  let ms=base+3*3600000
  for(let i=0;i<2;i++){
    const off=new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'shortOffset'}).formatToParts(new Date(ms)).find(p=>p.type==='timeZoneName')?.value??'GMT-3'
    const match=off.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/)
    const minutes=match?(Number(match[2])*60+Number(match[3]??0))*(match[1]==='-'?-1:1):0
    ms=base-minutes*60000
  }
  return new Date(ms)
}
export function queryPeriod(question:string, now=new Date()):Period {
  const q=normalizeQuestion(question),{year,month,day}=dayParts(now)
  const monthKey=(date:Date)=>{const p=dayParts(date);return `${p.year}-${String(p.month).padStart(2,'0')}`}
  let start:Date,end=now,label:string
  if(/\b(mes passado|mes anterior)\b/.test(q)){start=boundary(year,month-1,1);end=boundary(year,month,1);label='mês anterior'}
  else if(/\b(semana passada|semana anterior)\b/.test(q)){const monday=(new Date(Date.UTC(year,month-1,day)).getUTCDay()+6)%7;start=boundary(year,month,day-monday-7);end=boundary(year,month,day-monday);label='semana anterior'}
  else if(/\bontem\b/.test(q)){start=boundary(year,month,day-1);end=boundary(year,month,day);label='ontem'}
  else if(/\bhoje\b/.test(q)){start=boundary(year,month,day);label='hoje'}
  else if(/\bultimos 30 dias\b/.test(q)){start=boundary(year,month,day-29);label='últimos 30 dias'}
  else if(/\b(semana|semanal)\b/.test(q)){start=boundary(year,month,day-6);label='últimos 7 dias'}
  else {start=boundary(year,month,1);label='mês atual'}
  return {start,end,label,month:monthKey(start)}
}
export function comparablePeriods(now=new Date()) {
  return [queryPeriod('este mês',now),queryPeriod('mês passado',now)] as const
}
