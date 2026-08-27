/*
  Warnings:

  - You are about to drop the column `account_id` on the `subscriptions_referrals` table. All the data in the column will be lost.
  - You are about to drop the column `account_username` on the `subscriptions_referrals` table. All the data in the column will be lost.
  - The `status` column on the `subscriptions_referrals` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `account_id` on the `users_casino_wagers` table. All the data in the column will be lost.
  - You are about to drop the column `account_username` on the `users_casino_wagers` table. All the data in the column will be lost.
  - You are about to drop the column `referral_id` on the `users_casino_wagers` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `users_casino_wagers` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[provider,casino_id]` on the table `subscriptions_referrals` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[provider,casino_username]` on the table `subscriptions_referrals` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `casino_username` to the `subscriptions_referrals` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."SubscriptionReferralStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- DropForeignKey
ALTER TABLE "public"."users_casino_wagers" DROP CONSTRAINT "users_casino_wagers_referral_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."users_casino_wagers" DROP CONSTRAINT "users_casino_wagers_user_id_fkey";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:referral_id:asc_btree";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:referral_id:desc_btree";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:user_id:asc_btree";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:user_id:desc_btree";

-- AlterTable
ALTER TABLE "public"."subscriptions_referrals" DROP COLUMN "account_id",
DROP COLUMN "account_username",
ADD COLUMN     "casino_id" TEXT,
ADD COLUMN     "casino_username" TEXT NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."SubscriptionReferralStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "public"."users_casino_wagers" DROP COLUMN "account_id",
DROP COLUMN "account_username",
DROP COLUMN "referral_id",
DROP COLUMN "user_id",
ADD COLUMN     "casino_id" TEXT,
ADD COLUMN     "casino_username" TEXT;

-- DropEnum
DROP TYPE "public"."SubscriptionRefferalStatus";

-- CreateTable
CREATE TABLE "public"."leaderboards_records" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "leaderboard_id" INTEGER NOT NULL,
    "order" INTEGER NOT NULL,
    "provider" "public"."CasinoProviderEnum" NOT NULL,
    "prize" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "wagered" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "casino_id" TEXT,
    "casino_username" TEXT,

    CONSTRAINT "leaderboards_records_pkey" PRIMARY KEY ("leaderboard_id","order")
);

-- CreateTable
CREATE TABLE "public"."leaderboards" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "started_at" TIMESTAMP(3) NOT NULL,
    "ended_at" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "provider" "public"."CasinoProviderEnum" NOT NULL,
    "auto_recreate" BOOLEAN NOT NULL,
    "creator_id" INTEGER NOT NULL,

    CONSTRAINT "leaderboards_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "leaderboards_records:created_at:asc_btree" ON "public"."leaderboards_records"("created_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:created_at:desc_btree" ON "public"."leaderboards_records"("created_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:updated_at:asc_btree" ON "public"."leaderboards_records"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:updated_at:desc_btree" ON "public"."leaderboards_records"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:leaderboard_id:asc_btree" ON "public"."leaderboards_records"("leaderboard_id" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:leaderboard_id:desc_btree" ON "public"."leaderboards_records"("leaderboard_id" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:order:asc_btree" ON "public"."leaderboards_records"("order" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:order:desc_btree" ON "public"."leaderboards_records"("order" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:provider:asc_btree" ON "public"."leaderboards_records"("provider" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:provider:desc_btree" ON "public"."leaderboards_records"("provider" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:prize:asc_btree" ON "public"."leaderboards_records"("prize" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:prize:desc_btree" ON "public"."leaderboards_records"("prize" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:wagered:asc_btree" ON "public"."leaderboards_records"("wagered" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:wagered:desc_btree" ON "public"."leaderboards_records"("wagered" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:casino_id:asc_btree" ON "public"."leaderboards_records"("casino_id" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:casino_id:desc_btree" ON "public"."leaderboards_records"("casino_id" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:casino_username:asc_btree" ON "public"."leaderboards_records"("casino_username" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:casino_username:desc_btree" ON "public"."leaderboards_records"("casino_username" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:provider_casino_id:btree" ON "public"."leaderboards_records"("provider", "casino_id");

-- CreateIndex
CREATE INDEX "leaderboards_records:provider_casino_username:btree" ON "public"."leaderboards_records"("provider", "casino_username");

-- CreateIndex
CREATE INDEX "leaderboards:created_at:asc_btree" ON "public"."leaderboards"("created_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:created_at:desc_btree" ON "public"."leaderboards"("created_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboards:updated_at:asc_btree" ON "public"."leaderboards"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:updated_at:desc_btree" ON "public"."leaderboards"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboards:started_at:asc_btree" ON "public"."leaderboards"("started_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:started_at:desc_btree" ON "public"."leaderboards"("started_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboards:ended_at:asc_btree" ON "public"."leaderboards"("ended_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:ended_at:desc_btree" ON "public"."leaderboards"("ended_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboards:creator_id:asc_btree" ON "public"."leaderboards"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:creator_id:desc_btree" ON "public"."leaderboards"("creator_id" DESC);

-- CreateIndex
CREATE INDEX "leaderboards:provider:asc_btree" ON "public"."leaderboards"("provider" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:provider:desc_btree" ON "public"."leaderboards"("provider" DESC);

-- CreateIndex
CREATE INDEX "leaderboards:name:asc_btree" ON "public"."leaderboards"("name" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:name:desc_btree" ON "public"."leaderboards"("name" DESC);

-- CreateIndex
CREATE INDEX "leaderboards:name:gin" ON "public"."leaderboards" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:casino_id:asc_btree" ON "public"."subscriptions_referrals"("casino_id" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:casino_id:desc_btree" ON "public"."subscriptions_referrals"("casino_id" DESC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:casino_username:asc_btree" ON "public"."subscriptions_referrals"("casino_id" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:casino_username:desc_btree" ON "public"."subscriptions_referrals"("casino_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_referrals_provider_casino_id_key" ON "public"."subscriptions_referrals"("provider", "casino_id");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_referrals_provider_casino_username_key" ON "public"."subscriptions_referrals"("provider", "casino_username");

-- CreateIndex
CREATE INDEX "users_casino_wagers:casino_id:asc_btree" ON "public"."users_casino_wagers"("casino_id" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:casino_id:desc_btree" ON "public"."users_casino_wagers"("casino_id" DESC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:casino_username:asc_btree" ON "public"."users_casino_wagers"("casino_username" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:casino_username:desc_btree" ON "public"."users_casino_wagers"("casino_username" DESC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:provider_casino_id:asc_btree" ON "public"."users_casino_wagers"("provider", "casino_id");

-- CreateIndex
CREATE INDEX "users_casino_wagers:provider_casino_username:asc_btree" ON "public"."users_casino_wagers"("provider", "casino_username");

-- AddForeignKey
ALTER TABLE "public"."leaderboards_records" ADD CONSTRAINT "leaderboards_records_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "public"."leaderboards"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."leaderboards_records" ADD CONSTRAINT "leaderboards_records_provider_casino_id_fkey" FOREIGN KEY ("provider", "casino_id") REFERENCES "public"."subscriptions_referrals"("provider", "casino_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."leaderboards_records" ADD CONSTRAINT "leaderboards_records_provider_casino_username_fkey" FOREIGN KEY ("provider", "casino_username") REFERENCES "public"."subscriptions_referrals"("provider", "casino_username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."leaderboards" ADD CONSTRAINT "leaderboards_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_provider_casino_username_fkey" FOREIGN KEY ("provider", "casino_username") REFERENCES "public"."subscriptions_referrals"("provider", "casino_username") ON DELETE CASCADE ON UPDATE CASCADE;
