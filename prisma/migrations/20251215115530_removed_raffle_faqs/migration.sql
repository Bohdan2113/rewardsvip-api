/*
  Warnings:

  - You are about to drop the `raffle_faqs` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
ALTER TYPE "FaqType" ADD VALUE 'RAFFLES';

-- AlterEnum
ALTER TYPE "StaffPermission" ADD VALUE 'FAQS_MANAGEMENT';

-- DropForeignKey
ALTER TABLE "raffle_faqs" DROP CONSTRAINT "raffle_faqs_creator_id_fkey";

-- AlterTable
ALTER TABLE "faqs" ADD COLUMN     "creator_id" INTEGER;

-- DropTable
DROP TABLE "raffle_faqs";

-- CreateIndex
CREATE INDEX "faqs:creator_id:asc_btree" ON "faqs"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "faqs:creator_id:desc_btree" ON "faqs"("creator_id" DESC);

-- AddForeignKey
ALTER TABLE "faqs" ADD CONSTRAINT "faqs_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
