import { Router } from 'express'
import { addWater, createMeal, deleteMeal, deleteWater, getNutritionSummary, listMeals, saveNutritionGoal, updateMeal } from '../controllers/nutrition.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
export const nutritionRoutes = Router()
nutritionRoutes.use(requireAuth)
nutritionRoutes.get('/summary', getNutritionSummary)
nutritionRoutes.get('/meals', listMeals)
nutritionRoutes.post('/meals', createMeal)
nutritionRoutes.put('/meals/:id', updateMeal)
nutritionRoutes.delete('/meals/:id', deleteMeal)
nutritionRoutes.post('/water', addWater)
nutritionRoutes.delete('/water/:id', deleteWater)
nutritionRoutes.put('/goal', saveNutritionGoal)
