ALTER TABLE "User" ADD COLUMN "emailLoginCodeHash" TEXT,
ADD COLUMN "emailLoginCodeExpiresAt" TIMESTAMP(3),
ADD COLUMN "emailLoginCodeSentAt" TIMESTAMP(3),
ADD COLUMN "emailLoginCodeAttempts" INTEGER NOT NULL DEFAULT 0;
