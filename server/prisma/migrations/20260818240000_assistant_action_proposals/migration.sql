CREATE TABLE "AssistantActionProposal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "actionType" TEXT NOT NULL,
    "payloadJson" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "executedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssistantActionProposal_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AssistantActionProposal_userId_status_createdAt_idx"
ON "AssistantActionProposal"("userId", "status", "createdAt");

ALTER TABLE "AssistantActionProposal"
ADD CONSTRAINT "AssistantActionProposal_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
