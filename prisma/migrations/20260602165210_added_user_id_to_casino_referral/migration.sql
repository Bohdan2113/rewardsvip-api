/*
  Warnings:

  - A unique constraint covering the columns `[provider_id,userId]` on the table `casino_referrals` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[provider_id,casino_id]` on the table `casino_referrals` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[provider_id,casino_username,leaderboard_id]` on the table `leaderboards_excludes` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "leaderboards_excludes_provider_id_casino_username_key";

-- AlterTable
ALTER TABLE "casino_referrals" ADD COLUMN     "userId" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "casino_referrals_provider_id_userId_key" ON "casino_referrals"("provider_id", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "casino_referrals_provider_id_casino_id_key" ON "casino_referrals"("provider_id", "casino_id");

-- CreateIndex
CREATE UNIQUE INDEX "leaderboards_excludes_provider_id_casino_username_leaderboa_key" ON "leaderboards_excludes"("provider_id", "casino_username", "leaderboard_id");

-- AddForeignKey
ALTER TABLE "casino_referrals" ADD CONSTRAINT "casino_referrals_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
