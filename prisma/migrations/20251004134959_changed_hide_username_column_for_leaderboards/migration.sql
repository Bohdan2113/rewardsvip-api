/*
  Warnings:

  - You are about to drop the column `hide_usernames` on the `leaderboards` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "leaderboards" DROP COLUMN "hide_usernames",
ADD COLUMN     "mask_usernames" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "auto_recreate" SET DEFAULT false;
