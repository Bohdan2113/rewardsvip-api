/*
Warnings:

- You are about to drop the column `casino_id` on the `leaderboards_excludes` table. All the data in the column will be lost.
- You are about to drop the column `casino_id` on the `leaderboards_records` table. All the data in the column will be lost.
- You are about to drop the column `subscription_referral_id` on the `leaderboards_records` table. All the data in the column will be lost.
- You are about to drop the column `casino_id` on the `subscriptions_referrals` table. All the data in the column will be lost.
- You are about to drop the column `casino_id` on the `users_casino_wagers` table. All the data in the column will be lost.
- You are about to drop the column `subscription_referral_id` on the `users_casino_wagers` table. All the data in the column will be lost.
- Made the column `casino_username` on table `leaderboards_excludes` required. This step will fail if there are existing NULL values in that column.
- Made the column `casino_username` on table `subscriptions_referrals` required. This step will fail if there are existing NULL values in that column.
- Made the column `casino_username` on table `users_casino_wagers` required. This step will fail if there are existing NULL values in that column.

*/
DROP MATERIALIZED VIEW "users_statistics";

DROP MATERIALIZED VIEW "creators_statistics";

DROP MATERIALIZED VIEW "subscriptions_statistics";

DELETE FROM "leaderboards";

DELETE FROM "leaderboards_records";

DELETE FROM "leaderboards_excludes";

DELETE FROM "subscriptions_referrals";

DELETE FROM "users_casino_wagers";

-- DropForeignKey
ALTER TABLE "leaderboards_records"
DROP CONSTRAINT "leaderboards_records_subscription_referral_id_fkey";

-- DropForeignKey
ALTER TABLE "users_casino_wagers"
DROP CONSTRAINT "users_casino_wagers_subscription_referral_id_fkey";

-- DropIndex
DROP INDEX "leaderboards_excludes_provider_id_casino_id_key";

-- DropIndex
DROP INDEX "leaderboards_records:casino_id:btree";

-- DropIndex
DROP INDEX "leaderboards_records:leaderboard_id_referral_id:btree";

-- DropIndex
DROP INDEX "leaderboards_records:provider_id_casino_id:btree";

-- DropIndex
DROP INDEX "leaderboards_records:referral_id:btree";

-- DropIndex
DROP INDEX "subscriptions_referrals:casino_id:asc_btree";

-- DropIndex
DROP INDEX "subscriptions_referrals:casino_username:asc_btree";

-- DropIndex
DROP INDEX "subscriptions_referrals_provider_id_casino_id_key";

-- DropIndex
DROP INDEX "users_casino_wagers:casino_id:btree";

-- DropIndex
DROP INDEX "users_casino_wagers:creator_id_provider_casino_id:btree";

-- DropIndex
DROP INDEX "users_casino_wagers:provider_casino_id:btree";

-- DropIndex
DROP INDEX "users_casino_wagers:referral_id:btree";

-- AlterTable
ALTER TABLE "leaderboards_excludes"
DROP COLUMN "casino_id",
ALTER COLUMN "casino_username"
SET
  NOT NULL;

-- AlterTable
ALTER TABLE "leaderboards_records"
DROP COLUMN "casino_id",
DROP COLUMN "subscription_referral_id";

-- AlterTable
ALTER TABLE "subscriptions_referrals"
DROP COLUMN "casino_id",
ALTER COLUMN "casino_username"
SET
  NOT NULL;

-- AlterTable
ALTER TABLE "users_casino_wagers"
DROP COLUMN "casino_id",
DROP COLUMN "subscription_referral_id",
ALTER COLUMN "casino_username"
SET
  NOT NULL;

-- CreateTable
CREATE TABLE "casino_referrals" (
  "id" UUID NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "casino_id" TEXT,
  "casino_username" TEXT NOT NULL,
  "provider_id" UUID NOT NULL,
  CONSTRAINT "casino_referrals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "casino_referrals:created_at:btree" ON "casino_referrals" ("created_at");

-- CreateIndex
CREATE INDEX "casino_referrals:updated_at:btree" ON "casino_referrals" ("updated_at");

-- CreateIndex
CREATE INDEX "casino_referrals:provider_id:btree" ON "casino_referrals" ("provider_id");

-- CreateIndex
CREATE INDEX "casino_referrals:casino_id:btree" ON "casino_referrals" ("casino_id");

-- CreateIndex
CREATE INDEX "casino_referrals:casino_username:btree" ON "casino_referrals" ("casino_username");

-- CreateIndex
CREATE UNIQUE INDEX "casino_referrals_provider_id_casino_username_key" ON "casino_referrals" ("provider_id", "casino_username");

-- CreateIndex
CREATE UNIQUE INDEX "casino_referrals_provider_id_casino_id_casino_username_key" ON "casino_referrals" ("provider_id", "casino_id", "casino_username");

-- AddForeignKey
ALTER TABLE "casino_referrals" ADD CONSTRAINT "casino_referrals_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_excludes" ADD CONSTRAINT "leaderboards_excludes_provider_id_casino_username_fkey" FOREIGN KEY ("provider_id", "casino_username") REFERENCES "casino_referrals" ("provider_id", "casino_username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_provider_id_casino_username_fkey" FOREIGN KEY ("provider_id", "casino_username") REFERENCES "casino_referrals" ("provider_id", "casino_username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions_referrals" ADD CONSTRAINT "subscriptions_referrals_provider_id_casino_username_fkey" FOREIGN KEY ("provider_id", "casino_username") REFERENCES "casino_referrals" ("provider_id", "casino_username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_provider_id_casino_username_fkey" FOREIGN KEY ("provider_id", "casino_username") REFERENCES "casino_referrals" ("provider_id", "casino_username") ON DELETE CASCADE ON UPDATE CASCADE;
