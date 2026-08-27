/*
  Warnings:

  - You are about to drop the column `internal_notes` on the `support_tickets` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "support_tickets" DROP COLUMN "internal_notes",
ADD COLUMN     "notes" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "users_sessions" ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false;
