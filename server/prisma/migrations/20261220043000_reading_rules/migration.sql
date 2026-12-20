ALTER TABLE "UserSettings" ADD COLUMN "assistantFocus" TEXT NOT NULL DEFAULT 'balanced';
CREATE TABLE "ReadingRule" (
  "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "pages" INTEGER NOT NULL,
  "taskTitle" TEXT NOT NULL, "remainder" INTEGER NOT NULL DEFAULT 0,
  "isEnabled" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ReadingRule_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ReadingRule_pages_check" CHECK ("pages" BETWEEN 1 AND 500),
  CONSTRAINT "ReadingRule_remainder_check" CHECK ("remainder" >= 0 AND "remainder" < "pages"),
  CONSTRAINT "ReadingRule_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "ReadingRule_userId_isEnabled_idx" ON "ReadingRule"("userId","isEnabled");
CREATE TABLE "ReadingPageLog" (
  "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "requestId" TEXT NOT NULL,
  "pages" INTEGER NOT NULL, "tasksCreated" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ReadingPageLog_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ReadingPageLog_pages_check" CHECK ("pages" BETWEEN 1 AND 500),
  CONSTRAINT "ReadingPageLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "ReadingPageLog_userId_requestId_key" ON "ReadingPageLog"("userId","requestId");
CREATE INDEX "ReadingPageLog_userId_createdAt_idx" ON "ReadingPageLog"("userId","createdAt");
