ALTER TABLE "WorkoutPlan" ADD COLUMN "details" JSONB;
ALTER TABLE "LibraryBook" ADD COLUMN "audioChapter" INTEGER, ADD COLUMN "audioSeconds" INTEGER;
CREATE TABLE "WorkoutDraft" ("userId" TEXT NOT NULL, "payload" JSONB NOT NULL, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "WorkoutDraft_pkey" PRIMARY KEY ("userId"));
ALTER TABLE "WorkoutDraft" ADD CONSTRAINT "WorkoutDraft_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
