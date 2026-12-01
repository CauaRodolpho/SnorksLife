import { http } from '@/services/http'
import type { Meal, MealInput, NutritionGoal, NutritionSummary } from './nutrition.types'
export async function listMeals() { return (await http<{ meals: Meal[] }>('/nutrition/meals')).meals }
export async function getNutritionSummary() { return http<NutritionSummary>('/nutrition/summary') }
export async function createMeal(input: MealInput) { return (await http<{ meal: Meal }>('/nutrition/meals', { method:'POST', body: JSON.stringify(input) })).meal }
export async function updateMeal(id:string,input:MealInput) { return (await http<{ meal: Meal }>(`/nutrition/meals/${id}`, { method:'PUT', body: JSON.stringify(input) })).meal }
export async function deleteMeal(id:string) { return http<void>(`/nutrition/meals/${id}`, { method:'DELETE' }) }
export async function addWater(amountMl:number, consumedAt=new Date().toISOString()) { return http('/nutrition/water', { method:'POST', body: JSON.stringify({ amountMl, consumedAt }) }) }
export async function deleteWater(id:string) { return http<void>(`/nutrition/water/${id}`, { method:'DELETE' }) }
export async function saveNutritionGoal(goal:NutritionGoal) { return http('/nutrition/goal', { method:'PUT', body: JSON.stringify(goal) }) }
