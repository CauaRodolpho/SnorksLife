import { prisma } from '../../config/prisma.js'
import { normalizeQuestion, projectSafeQuery } from '../context/safe-query.js'
import { queryPeriod, comparablePeriods, type Period } from '../context/period.js'
import type { AssistantAnswer } from '../../services/assistant.service.js'
const money=(cents:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100)
type Row={type:string;amountCents:number;category:string|null}
export function financeTotals(rows:readonly Row[]){
  const categories=new Map<string,number>()
  let income=0,expense=0
  for(const row of rows){if(row.type==='income')income+=row.amountCents;else if(row.type==='expense'){expense+=row.amountCents;const key=row.category?.trim()||'Sem categoria';categories.set(key,(categories.get(key)??0)+row.amountCents)}}
  return {income,expense,net:income-expense,categories:[...categories].sort((a,b)=>b[1]-a[1])}
}
const read=(userId:string,p:Period)=>prisma.financialTransaction.findMany({where:{userId,occurredAt:{gte:p.start,lt:p.end}},select:{type:true,amountCents:true,category:true}})
export async function financeAgent(userId:string,question:string):Promise<AssistantAnswer|null>{
  const q=normalizeQuestion(question), projection=projectSafeQuery(question)
  if(projection.domains.length!==1||projection.domains[0]!=='finance')return null
  const comparison=/\b(compare|comparar|comparacao|em relacao)\b/.test(q)
  const previous=/\b(mes passado|mes anterior|semana passada|semana anterior|ontem)\b/.test(q)
  const budget=/\b(orcamento|limite|categoria|categorias)\b/.test(q)
  if(!comparison&&!previous&&!budget)return null
  // Explicit month comparison only: do not reinterpret arbitrary periods.
  if(comparison&&!/\bmes\b/.test(q))return null
  if(comparison){
    const [current,prior]=comparablePeriods()
    const [a,b]=await Promise.all([read(userId,current),read(userId,prior)])
    const t=financeTotals(a),p=financeTotals(b)
    return {intent:'finance.compare',chart:{title:'Despesas registradas',unit:'BRL',points:[{label:'Mês atual',value:t.expense/100},{label:'Mês anterior',value:p.expense/100}]},answer:`Despesas no mês atual até agora: ${money(t.expense)}. No mês anterior completo: ${money(p.expense)}. Diferença: ${money(t.expense-p.expense)}. Os períodos têm durações diferentes; isso não é uma previsão.`,evidence:[{label:'Mês atual',value:money(t.expense),path:'/finance'},{label:'Mês anterior',value:money(p.expense),path:'/finance'}],suggestions:['Quanto gastei no mês passado?','Como estão meus orçamentos?']}
  }
  const period=queryPeriod(question)
  const rows=await read(userId,period),totals=financeTotals(rows)
  if(budget){
    const budgets=await prisma.financeBudget.findMany({where:{userId,month:period.month},orderBy:{category:'asc'}})
    const categoryLines=totals.categories.slice(0,5).map(([name,cents])=>`${name}: ${money(cents)}`)
    const budgetLines=budgets.slice(0,5).map(b=>{const spent=totals.categories.filter(([name])=>normalizeQuestion(name)===normalizeQuestion(b.category)).reduce((sum,[,cents])=>sum+cents,0);return `${b.category}: ${money(spent)} de ${money(b.limitCents)} planejados`})
    return {intent:'finance.budget',answer:`Registros do ${period.label}: ${categoryLines.join('; ')||'sem despesas cadastradas'}. ${budgetLines.length?'Orçamentos do mês: '+budgetLines.join('; '):'Nenhum orçamento cadastrado para esse mês.'}${period.label!=='mês atual'&&period.label!=='mês anterior'?' Os gastos apresentados usam o intervalo solicitado, não o mês inteiro.':''}`,evidence:[{label:'Despesas no período',value:money(totals.expense),path:'/finance'},{label:'Orçamentos cadastrados',value:String(budgets.length),path:'/finance-planning'}],suggestions:['Quanto gastei este mês?']}
  }
  const income=/\b(recebi|receitas|entradas)\b/.test(q)
  return {intent:income?'finance.income.period':'finance.expense.period',answer:`${period.label}: ${money(income?totals.income:totals.expense)} em ${income?'receitas':'despesas'} registradas. ${rows.length?'Calculado com suas movimentações.':'Ainda não há movimentações nesse período.'}`,evidence:[{label:'Receitas',value:money(totals.income),path:'/finance'},{label:'Despesas',value:money(totals.expense),path:'/finance'}],suggestions:['Compare meus gastos deste mês com o mês passado.']}
}
