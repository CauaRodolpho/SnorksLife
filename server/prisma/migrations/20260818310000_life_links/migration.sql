CREATE TABLE "LifeLink" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "label" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LifeLink_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LifeLink_userId_sourceType_sourceId_targetType_targetId_key"
ON "LifeLink"("userId","sourceType","sourceId","targetType","targetId");

CREATE INDEX "LifeLink_userId_sourceType_sourceId_idx"
ON "LifeLink"("userId","sourceType","sourceId");

CREATE INDEX "LifeLink_userId_targetType_targetId_idx"
ON "LifeLink"("userId","targetType","targetId");

ALTER TABLE "LifeLink"
ADD CONSTRAINT "LifeLink_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
