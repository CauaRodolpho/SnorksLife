ALTER TABLE "LibraryBook" ADD COLUMN "readerPosition" TEXT,
ADD COLUMN "readerFormat" TEXT,
ADD COLUMN "readingSeconds" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "lastReadAt" TIMESTAMP(3);
