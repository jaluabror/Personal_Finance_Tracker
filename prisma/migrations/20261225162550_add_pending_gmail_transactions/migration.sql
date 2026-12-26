-- CreateEnum
CREATE TYPE "GmailTransactionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "PendingGmailTransaction" (
    "id" TEXT NOT NULL,
    "gmailMessageId" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "merchant" TEXT NOT NULL,
    "amount" DECIMAL(15,2),
    "type" "TransactionType",
    "date" TIMESTAMP(3),
    "status" "GmailTransactionStatus" NOT NULL DEFAULT 'PENDING',
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PendingGmailTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PendingGmailTransaction_userId_status_idx" ON "PendingGmailTransaction"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "PendingGmailTransaction_userId_gmailMessageId_key" ON "PendingGmailTransaction"("userId", "gmailMessageId");

-- AddForeignKey
ALTER TABLE "PendingGmailTransaction" ADD CONSTRAINT "PendingGmailTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
