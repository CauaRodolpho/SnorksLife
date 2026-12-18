CREATE TABLE "WorkoutPlan" ("id" TEXT NOT NULL PRIMARY KEY,"userId" TEXT NOT NULL,"name" TEXT NOT NULL,"weekday" INTEGER NOT NULL CHECK ("weekday" BETWEEN 0 AND 6),"exercises" TEXT[] NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL);
CREATE INDEX "WorkoutPlan_userId_weekday_idx" ON "WorkoutPlan"("userId","weekday");
CREATE TABLE "BodyWeightEntry" ("id" TEXT NOT NULL PRIMARY KEY,"userId" TEXT NOT NULL,"kilograms" DOUBLE PRECISION NOT NULL CHECK ("kilograms">0),"measuredOn" TEXT NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL);
CREATE UNIQUE INDEX "BodyWeightEntry_userId_measuredOn_key" ON "BodyWeightEntry"("userId","measuredOn");
ALTER TABLE "WorkoutPlan" ADD CONSTRAINT "WorkoutPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BodyWeightEntry" ADD CONSTRAINT "BodyWeightEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
