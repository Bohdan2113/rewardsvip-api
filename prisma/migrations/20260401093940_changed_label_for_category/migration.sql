/*
  Warnings:

  - You are about to drop the column `is_casino_category` on the `live_streams` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "live_streams" DROP COLUMN "is_casino_category",
ADD COLUMN     "is_casino" BOOLEAN NOT NULL DEFAULT true;
