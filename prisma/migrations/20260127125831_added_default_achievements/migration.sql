/*
  Warnings:

  - A unique constraint covering the columns `[default]` on the table `achievements` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "AchievementDefault" AS ENUM ('WAGER_START', 'WAGER_MID', 'WAGER_MAX', 'WATCH_BRONZE', 'WATCH_SILVER', 'WATCH_EMERALD', 'WATCH_CRYSTAL', 'SOCIAL_INSIDER', 'SOCIAL_CLOVER', 'COMMUNITY_HERO', 'EVENT_MVP');

-- AlterTable
ALTER TABLE "achievements" ADD COLUMN     "default" "AchievementDefault",
ALTER COLUMN "creator_id" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "achievements_default_key" ON "achievements"("default");
