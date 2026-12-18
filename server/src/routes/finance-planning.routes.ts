import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import { requireAuth, authenticatedHandler } from '../middleware/auth.middleware.js'
import { budgetSchema, monthSchema, recurringSchema, savingsSchema, monthRange, scheduledDate } from '../validators/finance-planning.validators.js'
export const financePlanningRoutes = Router()
financePlanningRoutes.use(requireAuth)
financePlanningRoutes.get('/',authenticatedHandler(async(req,res)=>{
  const month=monthSchema.safeParse(req.query.month)
  if(!month.success)return res.status(400).json({message:'Mês inválido.'})
  const userId=req.userId,{start,end}=monthRange(month.data)
  const [budgets,recurring,postings,goals,expenses]=await Promise.all([
    prisma.financeBudget.findMany({where:{userId,month:month.data},orderBy:{category:'asc'}}),
    prisma.recurringPlan.findMany({where:{userId},orderBy:{day:'asc'}}),
    prisma.recurringPosting.findMany({where:{userId,month:month.data},select:{planId:true}}),
    prisma.savingsGoal.findMany({where:{userId},orderBy:{createdAt:'desc'}}),
    prisma.financialTransaction.findMany({where:{userId,type:'expense',occurredAt:{gte:start,lt:end}},select:{category:true,amountCents:true}})
  ])
  const spent=new Map<string,number>()
  for(const item of expenses){const key=(item.category??'').trim().toLocaleLowerCase('pt-BR');spent.set(key,(spent.get(key)??0)+item.amountCents)}
  return res.json({budgets:budgets.map(b=>({...b,spentCents:spent.get(b.category)??0})),recurring:recurring.map(p=>({...p,posted:postings.some(x=>x.planId===p.id)})),goals})
}))
financePlanningRoutes.post('/budgets',authenticatedHandler(async(req,res)=>{
  const p=budgetSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Orçamento inválido.'})
  const row=await prisma.financeBudget.upsert({where:{userId_month_category:{userId:req.userId,month:p.data.month,category:p.data.category}},create:{...p.data,userId:req.userId},update:{limitCents:p.data.limitCents}})
  return res.status(201).json(row)
}))
financePlanningRoutes.post('/recurring',authenticatedHandler(async(req,res)=>{
  const p=recurringSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Compromisso inválido.'})
  return res.status(201).json(await prisma.recurringPlan.create({data:{...p.data,userId:req.userId}}))
}))
financePlanningRoutes.post('/recurring/:id/post',authenticatedHandler(async(req,res)=>{
  const month=monthSchema.safeParse(req.body?.month);if(!month.success)return res.status(400).json({message:'Mês inválido.'})
  const id=String(req.params.id),userId=req.userId
  try{
    const result=await prisma.$transaction(async tx=>{
      const plan=await tx.recurringPlan.findFirst({where:{id,userId}});if(!plan)return 'missing'
      const prior=await tx.recurringPosting.findUnique({where:{planId_month:{planId:id,month:month.data}}});if(prior)return 'duplicate'
      const transaction=await tx.financialTransaction.create({data:{userId,type:plan.type,amountCents:plan.amountCents,description:plan.name,category:plan.category,occurredAt:scheduledDate(month.data,plan.day)}})
      await tx.recurringPosting.create({data:{userId,planId:id,month:month.data,transactionId:transaction.id}})
      return 'created'
    })
    if(result==='missing')return res.status(404).json({message:'Compromisso não encontrado.'})
    if(result==='duplicate')return res.status(409).json({message:'Este mês já foi registrado.'})
    return res.status(201).json({registered:true})
  }catch(e){if(typeof e==='object'&&e!==null&&'code' in e&&e.code==='P2002')return res.status(409).json({message:'Este mês já foi registrado.'});throw e}
}))
financePlanningRoutes.post('/goals',authenticatedHandler(async(req,res)=>{
  const p=savingsSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Meta inválida.'})
  return res.status(201).json(await prisma.savingsGoal.create({data:{...p.data,userId:req.userId}}))
}))
financePlanningRoutes.put('/goals/:id',authenticatedHandler(async(req,res)=>{
  const p=savingsSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Meta inválida.'})
  const result=await prisma.savingsGoal.updateMany({where:{id:String(req.params.id),userId:req.userId},data:p.data});return result.count?res.status(204).send():res.status(404).json({message:'Meta não encontrada.'})
}))
financePlanningRoutes.delete('/:kind/:id',authenticatedHandler(async(req,res)=>{
  const where={id:String(req.params.id),userId:req.userId}
  const result=req.params.kind==='budgets'?await prisma.financeBudget.deleteMany({where}):req.params.kind==='recurring'?await prisma.recurringPlan.deleteMany({where}):req.params.kind==='goals'?await prisma.savingsGoal.deleteMany({where}):null
  return result?.count?res.status(204).send():res.status(404).json({message:'Registro não encontrado.'})
}))
