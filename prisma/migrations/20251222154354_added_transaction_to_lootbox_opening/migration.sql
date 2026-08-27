/*
  Warnings:

  - A unique constraint covering the columns `[transaction_id]` on the table `lootbox_open_histories` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `transaction_id` to the `lootbox_open_histories` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "lootbox_open_histories" ADD COLUMN     "transaction_id" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "lootbox_open_histories_transaction_id_key" ON "lootbox_open_histories"("transaction_id");

-- AddForeignKey
ALTER TABLE "lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
