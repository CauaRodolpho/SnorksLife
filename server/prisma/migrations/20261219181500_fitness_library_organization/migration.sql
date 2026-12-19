ALTER TABLE "LibraryBook" ADD COLUMN "collection" TEXT NOT NULL DEFAULT '';
CREATE TABLE "FitnessCatalogEntry" ("id" TEXT NOT NULL,"userId" TEXT NOT NULL,"name" TEXT NOT NULL,"normalizedName" TEXT NOT NULL,"muscleGroup" TEXT NOT NULL,"equipment" TEXT NOT NULL,"custom" BOOLEAN NOT NULL DEFAULT false,"favorite" BOOLEAN NOT NULL DEFAULT false,CONSTRAINT "FitnessCatalogEntry_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "FitnessCatalogEntry_userId_normalizedName_key" ON "FitnessCatalogEntry"("userId","normalizedName");
ALTER TABLE "FitnessCatalogEntry" ADD CONSTRAINT "FitnessCatalogEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE TABLE "CardioEntry" ("id" TEXT NOT NULL,"userId" TEXT NOT NULL,"activity" TEXT NOT NULL,"performedOn" TEXT NOT NULL,"minutes" INTEGER NOT NULL,"distanceKm" DOUBLE PRECISION,"notes" TEXT NOT NULL DEFAULT '',"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "CardioEntry_pkey" PRIMARY KEY ("id"));
CREATE INDEX "CardioEntry_userId_performedOn_idx" ON "CardioEntry"("userId","performedOn");
ALTER TABLE "CardioEntry" ADD CONSTRAINT "CardioEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
