/*
  Warnings:

  - A unique constraint covering the columns `[userId,gmailMessageId]` on the table `Transaction` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "gmailMessageId" TEXT,
ADD COLUMN     "needsReview" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "source" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_userId_gmailMessageId_key" ON "Transaction"("userId", "gmailMessageId");
