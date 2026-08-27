/*
  Warnings:

  - A unique constraint covering the columns `[casino_wager_id]` on the table `transactions` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "casino_wager_id" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "transactions_casino_wager_id_key" ON "transactions"("casino_wager_id");

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_casino_wager_id_fkey" FOREIGN KEY ("casino_wager_id") REFERENCES "users_casino_wagers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
