/*
  Warnings:

  - The primary key for the `leaderboards_records` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - A unique constraint covering the columns `[leaderboard_id,order]` on the table `leaderboards_records` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[leaderboard_record_id]` on the table `transactions` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "TransactionTag" ADD VALUE 'LEADERBOARD';

-- AlterTable
ALTER TABLE "leaderboards_records" DROP CONSTRAINT "leaderboards_records_pkey",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "leaderboards_records_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "leaderboard_record_id" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "leaderboards_records_leaderboard_id_order_key" ON "leaderboards_records"("leaderboard_id", "order");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_leaderboard_record_id_key" ON "transactions"("leaderboard_record_id");

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_leaderboard_record_id_fkey" FOREIGN KEY ("leaderboard_record_id") REFERENCES "leaderboards_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;
