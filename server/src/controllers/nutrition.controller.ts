import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { mealInputSchema, nutritionGoalSchema, nutritionIdSchema, waterInputSchema } from '../validators/nutrition.validators.js'

const includeMeal = { items: { orderBy: { createdAt: 'asc' as const } } }

export async function listMeals(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const meals = await prisma.meal.findMany({ where: { userId }, include: includeMeal, orderBy: [{ consumedAt: 'desc' }, { createdAt: 'desc' }] })
  return res.json({ meals })
}

export async function createMeal(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = mealInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const input = parsed.data
  const meal = await prisma.meal.create({ data: { userId, name: input.name, consumedAt: input.consumedAt, notes: input.notes || null, items: { create: input.items.map(item => ({ ...item, unit: item.unit || null, quantity: item.quantity ?? null })) } }, include: includeMeal })
  return res.status(201).json({ meal })
}

export async function updateMeal(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const params = nutritionIdSchema.safeParse(req.params); const parsed = mealInputSchema.safeParse(req.body)
  if (!params.success || !parsed.success) return res.status(400).json({ message: parsed.success ? 'Refeição inválida.' : parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const existing = await prisma.meal.findFirst({ where: { id: params.data.id, userId } })
  if (!existing) return res.status(404).json({ message: 'Refeição não encontrada.' })
  const input = parsed.data
  const meal = await prisma.$transaction(async tx => { await tx.mealItem.deleteMany({ where: { mealId: existing.id } }); return tx.meal.update({ where: { id: existing.id }, data: { name: input.name, consumedAt: input.consumedAt, notes: input.notes || null, items: { create: input.items.map(item => ({ ...item, unit: item.unit || null, quantity: item.quantity ?? null })) } }, include: includeMeal }) })
  return res.json({ meal })
}

export async function deleteMeal(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const params = nutritionIdSchema.safeParse(req.params)
  if (!params.success) return res.status(400).json({ message: 'Refeição inválida.' })
  const existing = await prisma.meal.findFirst({ where: { id: params.data.id, userId } })
  if (!existing) return res.status(404).json({ message: 'Refeição não encontrada.' })
  await prisma.meal.delete({ where: { id: existing.id } }); return res.status(204).send()
}

export async function addWater(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = waterInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const water = await prisma.waterIntake.create({ data: { userId, ...parsed.data } }); return res.status(201).json({ water })
}

export async function deleteWater(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest; const params = nutritionIdSchema.safeParse(req.params)
  if (!params.success) return res.status(400).json({ message: 'Registro inválido.' })
  const existing = await prisma.waterIntake.findFirst({ where: { id: params.data.id, userId } })
  if (!existing) return res.status(404).json({ message: 'Registro não encontrado.' })
  await prisma.waterIntake.delete({ where: { id: existing.id } }); return res.status(204).send()
}

export async function getNutritionSummary(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const start = new Date(); start.setHours(0,0,0,0); const end = new Date(start); end.setDate(end.getDate()+1)
  const [meals, water, goal] = await Promise.all([
    prisma.meal.findMany({ where: { userId, consumedAt: { gte: start, lt: end } }, include: { items: true }, orderBy: { consumedAt: 'desc' } }),
    prisma.waterIntake.findMany({ where: { userId, consumedAt: { gte: start, lt: end } }, orderBy: { consumedAt: 'desc' } }),
    prisma.nutritionGoal.findUnique({ where: { userId } }),
  ])
  const totals = meals.flatMap(m=>m.items).reduce((a,i)=>({ calories:a.calories+i.calories, proteinGrams:a.proteinGrams+i.proteinGrams, carbGrams:a.carbGrams+i.carbGrams, fatGrams:a.fatGrams+i.fatGrams }), { calories:0, proteinGrams:0, carbGrams:0, fatGrams:0 })
  const waterMl = water.reduce((sum,item)=>sum+item.amountMl,0)
  return res.json({ ...totals, waterMl, mealsToday: meals.length, goal: goal ?? { caloriesTarget:0, proteinTargetGrams:0, carbTargetGrams:0, fatTargetGrams:0, waterTargetMl:0 }, water })
}

export async function saveNutritionGoal(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest; const parsed = nutritionGoalSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Metas inválidas.' })
  const goal = await prisma.nutritionGoal.upsert({ where: { userId }, create: { userId, ...parsed.data }, update: parsed.data })
  return res.json({ goal })
}
