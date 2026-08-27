/*
  Warnings:

  - You are about to drop the column `type` on the `challenge_providers` table. All the data in the column will be lost.
  - You are about to drop the column `provider` on the `leaderboards` table. All the data in the column will be lost.
  - You are about to drop the column `provider` on the `leaderboards_records` table. All the data in the column will be lost.
  - You are about to drop the column `provider` on the `subscriptions_referrals` table. All the data in the column will be lost.
  - You are about to drop the column `provider` on the `users_casino_connections` table. All the data in the column will be lost.
  - You are about to drop the column `provider` on the `users_casino_wagers` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[casino_provider_id]` on the table `challenge_providers` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[provider_id,casino_id]` on the table `subscriptions_referrals` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[provider_id,casino_username]` on the table `subscriptions_referrals` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[provider_id,subscription_id]` on the table `subscriptions_referrals` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[user_id,provider_id]` on the table `users_casino_connections` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `name` to the `challenge_providers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `provider_id` to the `leaderboards` table without a default value. This is not possible if the table is not empty.
  - Added the required column `provider_id` to the `leaderboards_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `provider_id` to the `subscriptions_referrals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `provider_id` to the `users_casino_connections` table without a default value. This is not possible if the table is not empty.
  - Added the required column `provider_id` to the `users_casino_wagers` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ProviderType" AS ENUM ('SYSTEM', 'CREATOR');

-- CreateEnum
CREATE TYPE "ProviderStatus" AS ENUM ('ACTIVE', 'DRAFT');

-- DropIndex
DROP INDEX "public"."challenge_providers_type_key";

-- DropIndex
DROP INDEX "public"."leaderboards:provider:asc_btree";

-- DropIndex
DROP INDEX "public"."leaderboards:provider:desc_btree";

-- DropIndex
DROP INDEX "public"."leaderboards_records:provider:asc_btree";

-- DropIndex
DROP INDEX "public"."leaderboards_records:provider:desc_btree";

-- DropIndex
DROP INDEX "public"."leaderboards_records:provider_casino_id:btree";

-- DropIndex
DROP INDEX "public"."leaderboards_records:provider_casino_username:btree";

-- DropIndex
DROP INDEX "public"."subscriptions_referrals:provider:asc_btree";

-- DropIndex
DROP INDEX "public"."subscriptions_referrals:provider:desc_btree";

-- DropIndex
DROP INDEX "public"."subscriptions_referrals_provider_casino_id_key";

-- DropIndex
DROP INDEX "public"."subscriptions_referrals_provider_casino_username_key";

-- DropIndex
DROP INDEX "public"."subscriptions_referrals_provider_subscription_id_key";

-- DropIndex
DROP INDEX "public"."users_casino_connections:provider:asc_btree";

-- DropIndex
DROP INDEX "public"."users_casino_connections:provider:desc_btree";

-- DropIndex
DROP INDEX "public"."users_casino_connections_user_id_provider_key";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:creator_id_provider_casino_id:btree";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:creator_id_provider_casino_username:btree";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:provider:asc_btree";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:provider:desc_btree";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:provider_casino_id:asc_btree";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:provider_casino_username:asc_btree";

-- DropIndex
DROP INDEX "public"."users_casino_wagers:provider_creator_id:asc_btree";

-- AlterTable
ALTER TABLE "challenge_providers" DROP COLUMN "type",
ADD COLUMN     "casino_provider_id" INTEGER,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "provider_type" "ProviderType" NOT NULL DEFAULT 'SYSTEM',
ADD COLUMN     "status" "ProviderStatus" NOT NULL DEFAULT 'ACTIVE';

-- AlterTable
ALTER TABLE "leaderboards" DROP COLUMN "provider",
ADD COLUMN     "provider_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "leaderboards_records" DROP COLUMN "provider",
ADD COLUMN     "provider_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "subscriptions_referrals" DROP COLUMN "provider",
ADD COLUMN     "provider_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "users_casino_connections" DROP COLUMN "provider",
ADD COLUMN     "provider_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "users_casino_wagers" DROP COLUMN "provider",
ADD COLUMN     "provider_id" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "casino_providers" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "provider" "CasinoProviderEnum",
    "provider_image" TEXT,
    "creator_id" INTEGER,

    CONSTRAINT "casino_providers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "casino_providers:created_at:asc_btree" ON "casino_providers"("created_at" ASC);

-- CreateIndex
CREATE INDEX "casino_providers:created_at:desc_btree" ON "casino_providers"("created_at" DESC);

-- CreateIndex
CREATE INDEX "casino_providers:updated_at:asc_btree" ON "casino_providers"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "users_casino_providerscasino_connections:updated_at:desc_btree" ON "casino_providers"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "casino_providers:creator_id:asc_btree" ON "casino_providers"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "casino_providers:creator_id:desc_btree" ON "casino_providers"("creator_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "casino_providers_creator_id_name_key" ON "casino_providers"("creator_id", "name");

-- CreateIndex
CREATE UNIQUE INDEX "challenge_providers_casino_provider_id_key" ON "challenge_providers"("casino_provider_id");

-- CreateIndex
CREATE INDEX "leaderboards:provider_id:asc_btree" ON "leaderboards"("provider_id" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:provider_id:desc_btree" ON "leaderboards"("provider_id" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:provider_id:asc_btree" ON "leaderboards_records"("provider_id" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:provider_id:desc_btree" ON "leaderboards_records"("provider_id" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_records:provider_id_casino_id:btree" ON "leaderboards_records"("provider_id", "casino_id");

-- CreateIndex
CREATE INDEX "leaderboards_records:provider_id_casino_username:btree" ON "leaderboards_records"("provider_id", "casino_username");

-- CreateIndex
CREATE INDEX "subscriptions_referrals:provider_id:asc_btree" ON "subscriptions_referrals"("provider_id" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:provider_id:desc_btree" ON "subscriptions_referrals"("provider_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_referrals_provider_id_casino_id_key" ON "subscriptions_referrals"("provider_id", "casino_id");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_referrals_provider_id_casino_username_key" ON "subscriptions_referrals"("provider_id", "casino_username");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_referrals_provider_id_subscription_id_key" ON "subscriptions_referrals"("provider_id", "subscription_id");

-- CreateIndex
CREATE INDEX "users_casino_connections:provider_id:asc_btree" ON "users_casino_connections"("provider_id" ASC);

-- CreateIndex
CREATE INDEX "users_casino_connections:provider_id:desc_btree" ON "users_casino_connections"("provider_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "users_casino_connections_user_id_provider_id_key" ON "users_casino_connections"("user_id", "provider_id");

-- CreateIndex
CREATE INDEX "users_casino_wagers:provider_id:asc_btree" ON "users_casino_wagers"("provider_id" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:provider_id:desc_btree" ON "users_casino_wagers"("provider_id" DESC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:provider_creator_id:asc_btree" ON "users_casino_wagers"("provider_id", "creator_id");

-- CreateIndex
CREATE INDEX "users_casino_wagers:provider_casino_id:asc_btree" ON "users_casino_wagers"("provider_id", "casino_id");

-- CreateIndex
CREATE INDEX "users_casino_wagers:provider_casino_username:asc_btree" ON "users_casino_wagers"("provider_id", "casino_username");

-- CreateIndex
CREATE INDEX "users_casino_wagers:creator_id_provider_casino_id:btree" ON "users_casino_wagers"("creator_id", "provider_id", "casino_id");

-- CreateIndex
CREATE INDEX "users_casino_wagers:creator_id_provider_casino_username:btree" ON "users_casino_wagers"("creator_id", "provider_id", "casino_username");

-- AddForeignKey
ALTER TABLE "casino_providers" ADD CONSTRAINT "casino_providers_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_providers" ADD CONSTRAINT "challenge_providers_casino_provider_id_fkey" FOREIGN KEY ("casino_provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards" ADD CONSTRAINT "leaderboards_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions_referrals" ADD CONSTRAINT "subscriptions_referrals_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_casino_connections" ADD CONSTRAINT "users_casino_connections_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
