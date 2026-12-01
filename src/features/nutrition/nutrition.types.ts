export interface MealItem { id?: string; name: string; quantity: number | null; unit: string | null; calories: number; proteinGrams: number; carbGrams: number; fatGrams: number }
export interface Meal { id: string; name: string; consumedAt: string; notes: string | null; createdAt: string; updatedAt: string; items: MealItem[] }
export interface MealInput { name: string; consumedAt: string; notes?: string | null; items: MealItem[] }
export interface NutritionGoal { caloriesTarget: number; proteinTargetGrams: number; carbTargetGrams: number; fatTargetGrams: number; waterTargetMl: number }
export interface WaterIntake { id: string; amountMl: number; consumedAt: string; createdAt: string }
export interface NutritionSummary { calories: number; proteinGrams: number; carbGrams: number; fatGrams: number; waterMl: number; mealsToday: number; goal: NutritionGoal; water: WaterIntake[] }
