import { z } from 'zod'

const mealItemSchema = z.object({
  name: z.string().trim().min(1, 'Informe o alimento.').max(120),
  quantity: z.coerce.number().min(0).max(100000).nullable().optional(),
  unit: z.string().trim().max(30).nullable().optional(),
  calories: z.coerce.number().int().min(0).max(100000),
  proteinGrams: z.coerce.number().min(0).max(10000),
  carbGrams: z.coerce.number().min(0).max(10000),
  fatGrams: z.coerce.number().min(0).max(10000),
})

export const mealInputSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome da refeição.').max(100),
  consumedAt: z.coerce.date(),
  notes: z.string().trim().max(500).nullable().optional(),
  items: z.array(mealItemSchema).min(1, 'Adicione pelo menos um alimento.').max(100),
})

export const waterInputSchema = z.object({
  amountMl: z.coerce.number().int().min(1).max(10000),
  consumedAt: z.coerce.date(),
})

export const nutritionGoalSchema = z.object({
  caloriesTarget: z.coerce.number().int().min(0).max(20000),
  proteinTargetGrams: z.coerce.number().min(0).max(2000),
  carbTargetGrams: z.coerce.number().min(0).max(3000),
  fatTargetGrams: z.coerce.number().min(0).max(1000),
  waterTargetMl: z.coerce.number().int().min(0).max(20000),
})

export const nutritionIdSchema = z.object({ id: z.string().min(1) })
