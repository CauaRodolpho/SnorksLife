import { prisma } from '../../config/prisma.js'
import { normalizeQuestion,projectSafeQuery } from '../context/safe-query.js'
import { queryPeriod } from '../context/period.js'
import type { AssistantAnswer } from '../../services/assistant.service.js'
export async function nutritionAgent(userId:string,question:string):Promise<AssistantAnswer|null>{
  const q=normalizeQuestion(question),domains=projectSafeQuery(question).domains
  if(domains.length!==1||domains[0]!=='nutrition'||!(/\b(diario|refeicoes|hidratacao|agua|nutricao|alimentacao)\b/.test(q)))return null
  if(/\b(compare|comparar|comparacao|ano passado|anteontem)\b/.test(q))return null
  const period=queryPeriod(/\b(semana|mes|ontem|hoje)\b/.test(q)?question:'hoje')
  const [meals,water]=await Promise.all([
    prisma.meal.findMany({where:{userId,consumedAt:{gte:period.start,lt:period.end}},select:{name:true,consumedAt:true},orderBy:{consumedAt:'desc'},take:5}),
    prisma.waterIntake.aggregate({where:{userId,consumedAt:{gte:period.start,lt:period.end}},_sum:{amountMl:true}}),
  ])
  const count=await prisma.meal.count({where:{userId,consumedAt:{gte:period.start,lt:period.end}}})
  return {intent:'nutrition.journal',answer:`Diário de alimentação (${period.label}): ${count} refeição(ões) registradas e ${water._sum.amountMl??0} ml de água registrados. ${meals.length?'Registros recentes: '+meals.map(m=>m.name).join('; '):'Não há refeições nesse intervalo.'} Os registros refletem apenas o que foi informado no app.`,evidence:[{label:'Refeições',value:String(count),path:'/nutrition'},{label:'Água registrada',value:`${water._sum.amountMl??0} ml`,path:'/nutrition'}],suggestions:['Como está minha nutrição hoje?']}
}
