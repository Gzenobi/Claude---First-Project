-- CreateTable
CREATE TABLE "PendingImportBatch" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "dataJson" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PendingImportBatch_pkey" PRIMARY KEY ("id")
);
