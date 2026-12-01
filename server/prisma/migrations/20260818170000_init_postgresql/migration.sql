-- Initial PostgreSQL schema for LifeTracker
CREATE TABLE "User" ("id" TEXT NOT NULL, "name" TEXT NOT NULL, "email" TEXT NOT NULL, "passwordHash" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "User_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE TABLE "FinancialTransaction" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "type" TEXT NOT NULL, "amountCents" INTEGER NOT NULL, "description" TEXT NOT NULL, "category" TEXT, "occurredAt" TIMESTAMP(3) NOT NULL, "notes" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "FinancialTransaction_pkey" PRIMARY KEY ("id"), CONSTRAINT "FinancialTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "FinancialTransaction_userId_occurredAt_idx" ON "FinancialTransaction"("userId", "occurredAt");

CREATE TABLE "Workout" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "name" TEXT NOT NULL, "durationMinutes" INTEGER, "performedAt" TIMESTAMP(3) NOT NULL, "notes" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Workout_pkey" PRIMARY KEY ("id"), CONSTRAINT "Workout_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "Workout_userId_performedAt_idx" ON "Workout"("userId", "performedAt");

CREATE TABLE "Exercise" ("id" TEXT NOT NULL, "workoutId" TEXT NOT NULL, "name" TEXT NOT NULL, "order" INTEGER NOT NULL DEFAULT 0, "notes" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Exercise_pkey" PRIMARY KEY ("id"), CONSTRAINT "Exercise_workoutId_fkey" FOREIGN KEY ("workoutId") REFERENCES "Workout"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "Exercise_workoutId_order_idx" ON "Exercise"("workoutId", "order");

CREATE TABLE "WorkoutSet" ("id" TEXT NOT NULL, "exerciseId" TEXT NOT NULL, "setNumber" INTEGER NOT NULL, "reps" INTEGER, "weightKg" DOUBLE PRECISION, "completed" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "WorkoutSet_pkey" PRIMARY KEY ("id"), CONSTRAINT "WorkoutSet_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "Exercise"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "WorkoutSet_exerciseId_setNumber_idx" ON "WorkoutSet"("exerciseId", "setNumber");

CREATE TABLE "Meal" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "name" TEXT NOT NULL, "consumedAt" TIMESTAMP(3) NOT NULL, "notes" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Meal_pkey" PRIMARY KEY ("id"), CONSTRAINT "Meal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "Meal_userId_consumedAt_idx" ON "Meal"("userId", "consumedAt");

CREATE TABLE "MealItem" ("id" TEXT NOT NULL, "mealId" TEXT NOT NULL, "name" TEXT NOT NULL, "quantity" DOUBLE PRECISION, "unit" TEXT, "calories" INTEGER NOT NULL DEFAULT 0, "proteinGrams" DOUBLE PRECISION NOT NULL DEFAULT 0, "carbGrams" DOUBLE PRECISION NOT NULL DEFAULT 0, "fatGrams" DOUBLE PRECISION NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "MealItem_pkey" PRIMARY KEY ("id"), CONSTRAINT "MealItem_mealId_fkey" FOREIGN KEY ("mealId") REFERENCES "Meal"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "MealItem_mealId_idx" ON "MealItem"("mealId");

CREATE TABLE "WaterIntake" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "amountMl" INTEGER NOT NULL, "consumedAt" TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "WaterIntake_pkey" PRIMARY KEY ("id"), CONSTRAINT "WaterIntake_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "WaterIntake_userId_consumedAt_idx" ON "WaterIntake"("userId", "consumedAt");

CREATE TABLE "NutritionGoal" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "caloriesTarget" INTEGER NOT NULL DEFAULT 0, "proteinTargetGrams" DOUBLE PRECISION NOT NULL DEFAULT 0, "carbTargetGrams" DOUBLE PRECISION NOT NULL DEFAULT 0, "fatTargetGrams" DOUBLE PRECISION NOT NULL DEFAULT 0, "waterTargetMl" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "NutritionGoal_pkey" PRIMARY KEY ("id"), CONSTRAINT "NutritionGoal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE UNIQUE INDEX "NutritionGoal_userId_key" ON "NutritionGoal"("userId");

CREATE TABLE "Habit" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "name" TEXT NOT NULL, "description" TEXT, "frequency" TEXT NOT NULL, "targetPerWeek" INTEGER NOT NULL DEFAULT 7, "isActive" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Habit_pkey" PRIMARY KEY ("id"), CONSTRAINT "Habit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "Habit_userId_isActive_idx" ON "Habit"("userId", "isActive");

CREATE TABLE "HabitCompletion" ("id" TEXT NOT NULL, "habitId" TEXT NOT NULL, "completedAt" TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "HabitCompletion_pkey" PRIMARY KEY ("id"), CONSTRAINT "HabitCompletion_habitId_fkey" FOREIGN KEY ("habitId") REFERENCES "Habit"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "HabitCompletion_habitId_completedAt_idx" ON "HabitCompletion"("habitId", "completedAt");

CREATE TABLE "Task" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "title" TEXT NOT NULL, "description" TEXT, "priority" TEXT NOT NULL DEFAULT 'medium', "status" TEXT NOT NULL DEFAULT 'pending', "dueAt" TIMESTAMP(3), "completedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Task_pkey" PRIMARY KEY ("id"), CONSTRAINT "Task_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "Task_userId_status_idx" ON "Task"("userId", "status");

CREATE TABLE "Goal" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "title" TEXT NOT NULL, "description" TEXT, "progress" INTEGER NOT NULL DEFAULT 0, "status" TEXT NOT NULL DEFAULT 'active', "targetDate" TIMESTAMP(3), "completedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Goal_pkey" PRIMARY KEY ("id"), CONSTRAINT "Goal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "Goal_userId_status_idx" ON "Goal"("userId", "status");

CREATE TABLE "CalendarEvent" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "title" TEXT NOT NULL, "description" TEXT, "startsAt" TIMESTAMP(3) NOT NULL, "endsAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "CalendarEvent_pkey" PRIMARY KEY ("id"), CONSTRAINT "CalendarEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "CalendarEvent_userId_startsAt_idx" ON "CalendarEvent"("userId", "startsAt");

CREATE TABLE "UserSettings" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "theme" TEXT NOT NULL DEFAULT 'system', "language" TEXT NOT NULL DEFAULT 'pt-BR', "timezone" TEXT NOT NULL DEFAULT 'America/Sao_Paulo', "notifications" BOOLEAN NOT NULL DEFAULT true, "habitReminders" BOOLEAN NOT NULL DEFAULT true, "taskReminders" BOOLEAN NOT NULL DEFAULT true, "goalReminders" BOOLEAN NOT NULL DEFAULT true, "nutritionReminders" BOOLEAN NOT NULL DEFAULT false, "workoutReminders" BOOLEAN NOT NULL DEFAULT false, "weeklySummary" BOOLEAN NOT NULL DEFAULT true, "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false, "onboardingAreas" TEXT NOT NULL DEFAULT '[]', "onboardingGoals" TEXT NOT NULL DEFAULT '[]', "onboardingFocus" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "UserSettings_pkey" PRIMARY KEY ("id"), CONSTRAINT "UserSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE UNIQUE INDEX "UserSettings_userId_key" ON "UserSettings"("userId");

CREATE TABLE "Notification" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "fingerprint" TEXT NOT NULL, "type" TEXT NOT NULL, "level" TEXT NOT NULL DEFAULT 'info', "title" TEXT NOT NULL, "message" TEXT NOT NULL, "actionPath" TEXT, "sourceType" TEXT, "sourceId" TEXT, "readAt" TIMESTAMP(3), "dismissedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Notification_pkey" PRIMARY KEY ("id"), CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE UNIQUE INDEX "Notification_userId_fingerprint_key" ON "Notification"("userId", "fingerprint");
CREATE INDEX "Notification_userId_readAt_createdAt_idx" ON "Notification"("userId", "readAt", "createdAt");
