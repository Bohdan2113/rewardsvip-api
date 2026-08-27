/*
  Warnings:

  - A unique constraint covering the columns `[original_transaction_id]` on the table `transactions` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "original_transaction_id" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "transactions_original_transaction_id_key" ON "transactions"("original_transaction_id");

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_original_transaction_id_fkey" FOREIGN KEY ("original_transaction_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
