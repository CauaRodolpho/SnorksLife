ALTER TABLE "AssistantMessage" ADD COLUMN "conversationId" TEXT NOT NULL DEFAULT 'default';
ALTER TABLE "AssistantActionProposal" ADD COLUMN "conversationId" TEXT NOT NULL DEFAULT 'default';
CREATE INDEX "AssistantMessage_userId_conversationId_createdAt_idx" ON "AssistantMessage"("userId", "conversationId", "createdAt");
CREATE INDEX "AssistantActionProposal_userId_conversationId_createdAt_idx" ON "AssistantActionProposal"("userId", "conversationId", "createdAt");
