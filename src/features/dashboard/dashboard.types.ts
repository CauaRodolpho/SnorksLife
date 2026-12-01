export type DashboardSummary = {
  balance: number
  workouts: number
  habitsCompleted: number
  pendingTasks: number
  goals: number
  events: number
}

export type DashboardTask = {
  id: string
  title: string
  priority: string
  status: string
  dueAt: string | null
}

export type DashboardHabit = {
  id: string
  name: string
  frequency: string
  targetPerWeek: number
  completed: boolean
}

export type DashboardEvent = {
  id: string
  title: string
  description: string | null
  startsAt: string
  endsAt: string | null
}

export type DashboardActivity = {
  id: string
  type: 'finance' | 'workout' | 'nutrition' | 'task' | 'habit' | 'event' | 'goal'
  title: string
  description: string
  occurredAt: string
  href: string
}

export type DashboardData = {
  summary: DashboardSummary
  today: {
    tasks: DashboardTask[]
    habits: DashboardHabit[]
    events: DashboardEvent[]
  }
  finance30: {
    income: number
    expenses: number
    net: number
    count: number
  }
  latestWorkout: {
    id: string
    name: string
    durationMinutes: number | null
    performedAt: string
    exercises: { id: string }[]
  } | null
  activeGoals: {
    id: string
    title: string
    progress: number
    targetDate: string | null
  }[]
  upcomingEvents: {
    id: string
    title: string
    startsAt: string
  }[]
  recentActivity: DashboardActivity[]
  intelligence: {
    focusLevel: 'low' | 'medium' | 'high'
    attentionScore: number
    overdueTasks: number
    pendingHabits: number
    connections: number
    primaryFocus: { title: string; description: string; path: string; kind: string }
    insights: {
      id: string
      category: string
      severity: 'info' | 'warning' | 'positive'
      title: string
      message: string
      metric: string
      comparison?: string
      path: string
    }[]
  }
}
