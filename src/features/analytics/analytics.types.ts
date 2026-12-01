export type AnalyticsOverview = {
  periodDays: number
  generatedAt: string
  finance: { balance: number; income30d: number; expense30d: number; net30d: number; transactions30d: number }
  workouts: { total30d: number; minutes30d: number; volumeKg30d: number; activeDays30d: number }
  nutrition: { trackedDays30d: number; meals30d: number; averageCaloriesTrackedDay: number; proteinGrams30d: number; waterMl30d: number }
  habits: { active: number; completions30d: number; consistency30d: number }
  tasks: { open: number; completed30d: number; overdue: number }
  goals: { active: number; completed30d: number; averageProgress: number }
  weekly: Array<{ label: string; from: string; net: number; workouts: number; habitCompletions: number; tasksCompleted: number }>
}
