/*
  Warnings:

  - Added the required column `creator_id` to the `users_casino_wagers` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."leaderboards_records" DROP CONSTRAINT "leaderboards_records_provider_casino_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."leaderboards_records" DROP CONSTRAINT "leaderboards_records_provider_casino_username_fkey";

-- DropForeignKey
DELETE FROM "users_casino_wagers";
ALTER TABLE "public"."users_casino_wagers" DROP CONSTRAINT "users_casino_wagers_provider_casino_username_fkey";

-- AlterTable
ALTER TABLE "public"."subscriptions_referrals" ALTER COLUMN "casino_username" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."users" ADD COLUMN     "experience_level" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "experience_points" DECIMAL(65,30) NOT NULL DEFAULT 0,
ADD COLUMN     "onboarding_completed" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."users_casino_wagers" ADD COLUMN     "creator_id" INTEGER NOT NULL,
ADD COLUMN     "subscription_referral_id" INTEGER;

-- CreateTable
CREATE TABLE "public"."experience_levels" (
    "level" INTEGER NOT NULL,
    "points" DECIMAL(65,30) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "experience_levels_pkey" PRIMARY KEY ("level")
);

-- CreateIndex
CREATE INDEX "experience_levels:created_at:asc_btree" ON "public"."experience_levels"("created_at" ASC);

-- CreateIndex
CREATE INDEX "experience_levels:created_at:desc_btree" ON "public"."experience_levels"("created_at" DESC);

-- CreateIndex
CREATE INDEX "experience_levels:updated_at:asc_btree" ON "public"."experience_levels"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "experience_levels:updated_at:desc_btree" ON "public"."experience_levels"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "experience_levels:points:asc_btree" ON "public"."experience_levels"("points" ASC);

-- CreateIndex
CREATE INDEX "experience_levels:points:desc_btree" ON "public"."experience_levels"("points" DESC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:creator_id:asc_btree" ON "public"."users_casino_wagers"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:creator_id:desc_btree" ON "public"."users_casino_wagers"("creator_id" DESC);

-- AddForeignKey
ALTER TABLE "public"."users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_subscription_referral_id_fkey" FOREIGN KEY ("subscription_referral_id") REFERENCES "public"."subscriptions_referrals"("id") ON DELETE SET NULL ON UPDATE CASCADE;
