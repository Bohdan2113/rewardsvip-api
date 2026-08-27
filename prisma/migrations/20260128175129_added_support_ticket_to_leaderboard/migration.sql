/*
  Warnings:

  - A unique constraint covering the columns `[support_ticket_id]` on the table `leaderboards_records` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "leaderboards_records" ADD COLUMN     "support_ticket_id" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "leaderboards_records_support_ticket_id_key" ON "leaderboards_records"("support_ticket_id");

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_support_ticket_id_fkey" FOREIGN KEY ("support_ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
