CREATE TABLE "ActivityRule" (
 "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "definition" TEXT NOT NULL, "progress" TEXT NOT NULL DEFAULT '{}', "enabled" BOOLEAN NOT NULL DEFAULT true,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ActivityRule_userId_idx" ON "ActivityRule"("userId");
CREATE TABLE "ActivityReward" (
 "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "ruleId" TEXT NOT NULL, "eventId" TEXT NOT NULL, "description" TEXT NOT NULL, "cycles" INTEGER NOT NULL,
 "cents" BIGINT NOT NULL, "status" TEXT NOT NULL, "destination" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "resolvedAt" TIMESTAMP(3)
);
CREATE UNIQUE INDEX "ActivityReward_ruleId_eventId_key" ON "ActivityReward"("ruleId","eventId");
CREATE INDEX "ActivityReward_userId_status_createdAt_idx" ON "ActivityReward"("userId","status","createdAt");
