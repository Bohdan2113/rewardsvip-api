/*
  Warnings:

  - A unique constraint covering the columns `[support_ticket_id]` on the table `user_challenges` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "user_challenges" ADD COLUMN     "support_ticket_id" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "user_challenges_support_ticket_id_key" ON "user_challenges"("support_ticket_id");

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_support_ticket_id_fkey" FOREIGN KEY ("support_ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
