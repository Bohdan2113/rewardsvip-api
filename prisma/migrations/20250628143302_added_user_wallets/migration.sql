/*
  Warnings:

  - You are about to drop the `permissions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `roles` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `users_roles` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[store_id]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "ChallengeType" AS ENUM ('TIME_BASED', 'AMOUNT_BASED');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('CREDIT', 'DEBIT');

-- CreateEnum
CREATE TYPE "ChallengeStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('User', 'Admin', 'Creator');

-- CreateEnum
CREATE TYPE "WalletType" AS ENUM ('USD', 'GENERAL', 'STREAMER');

-- DropForeignKey
ALTER TABLE "permissions" DROP CONSTRAINT "permissions_role_id_fkey";

-- DropForeignKey
ALTER TABLE "users_roles" DROP CONSTRAINT "users_roles_role_id_fkey";

-- DropForeignKey
ALTER TABLE "users_roles" DROP CONSTRAINT "users_roles_user_id_fkey";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "roles" "UserRole"[],
ADD COLUMN     "store_id" INTEGER;

-- DropTable
DROP TABLE "permissions";

-- DropTable
DROP TABLE "roles";

-- DropTable
DROP TABLE "users_roles";

-- DropEnum
DROP TYPE "ActionEnum";

-- DropEnum
DROP TYPE "SubjectsEnum";

-- CreateTable
CREATE TABLE "challenge_providers" (
    "id" SERIAL NOT NULL,
    "type" "ProviderEnum" NOT NULL,

    CONSTRAINT "challenge_providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "challenge_template_providers" (
    "challenge_template_id" INTEGER NOT NULL,
    "provider_id" INTEGER NOT NULL,

    CONSTRAINT "challenge_template_providers_pkey" PRIMARY KEY ("challenge_template_id","provider_id")
);

-- CreateTable
CREATE TABLE "challenge_templates" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "type" "ChallengeType" NOT NULL,
    "service_type" "WalletType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "challenge_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_challenges" (
    "id" SERIAL NOT NULL,
    "target_duration" INTEGER NOT NULL DEFAULT 0,
    "target_amount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "reward_amount" DECIMAL(65,30) NOT NULL DEFAULT 0.0,
    "task_template_id" INTEGER NOT NULL,
    "store_id" INTEGER NOT NULL,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_challenges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stores" (
    "id" SERIAL NOT NULL,
    "description" TEXT,
    "type" "WalletType" NOT NULL,
    "owner_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subscriber_id" INTEGER NOT NULL,
    "subscriber_to_id" INTEGER NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "amount" DECIMAL(65,30) NOT NULL,
    "type" "TransactionType" NOT NULL,
    "tag" TEXT,
    "wallet_id" INTEGER NOT NULL,
    "user_challenge_progress_id" INTEGER NOT NULL,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_challenges" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "status" "ChallengeStatus" NOT NULL DEFAULT 'PENDING',
    "progress_duration" INTEGER NOT NULL DEFAULT 0,
    "progress_amount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "store_challenge_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "user_challenges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallets" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "type" "WalletType" NOT NULL,
    "balance" DECIMAL(65,30) NOT NULL DEFAULT 0.0,
    "user_id" INTEGER NOT NULL,
    "store_id" INTEGER NOT NULL,

    CONSTRAINT "wallets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "challenge_providers_type_key" ON "challenge_providers"("type");

-- CreateIndex
CREATE INDEX "challenge_template_providers:task_template_id:asc_btree" ON "challenge_template_providers"("challenge_template_id" ASC);

-- CreateIndex
CREATE INDEX "challenge_template_providers:task_template_id:desc_btree" ON "challenge_template_providers"("challenge_template_id" DESC);

-- CreateIndex
CREATE INDEX "challenge_template_providers:provider_id:asc_btree" ON "challenge_template_providers"("provider_id" ASC);

-- CreateIndex
CREATE INDEX "challenge_template_providers:provider_id:desc_btree" ON "challenge_template_providers"("provider_id" DESC);

-- CreateIndex
CREATE INDEX "challenge_templates:type:asc_btree" ON "challenge_templates"("type" ASC);

-- CreateIndex
CREATE INDEX "challenge_templates:type:desc_btree" ON "challenge_templates"("type" DESC);

-- CreateIndex
CREATE INDEX "challenge_templates:service_type:asc_btree" ON "challenge_templates"("service_type" ASC);

-- CreateIndex
CREATE INDEX "challenge_templates:service_type:desc_btree" ON "challenge_templates"("service_type" DESC);

-- CreateIndex
CREATE INDEX "challenge_templates:created_at:asc_btree" ON "challenge_templates"("created_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_templates:created_at:desc_btree" ON "challenge_templates"("created_at" DESC);

-- CreateIndex
CREATE INDEX "challenge_templates:updated_at:asc_btree" ON "challenge_templates"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_templates:updated_at:desc_btree" ON "challenge_templates"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "store_challenges:created_at:asc_btree" ON "store_challenges"("created_at" ASC);

-- CreateIndex
CREATE INDEX "store_challenges:created_at:desc_btree" ON "store_challenges"("created_at" DESC);

-- CreateIndex
CREATE INDEX "store_challenges:updated_at:asc_btree" ON "store_challenges"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "store_challenges:updated_at:desc_btree" ON "store_challenges"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "store_challenges_store_id_task_template_id_key" ON "store_challenges"("store_id", "task_template_id");

-- CreateIndex
CREATE UNIQUE INDEX "stores_owner_id_key" ON "stores"("owner_id");

-- CreateIndex
CREATE INDEX "stores:owner_id_is_platform_store:btree" ON "stores"("owner_id", "type");

-- CreateIndex
CREATE INDEX "users:description:gin" ON "stores" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "stores:type:asc_btree" ON "stores"("type" ASC);

-- CreateIndex
CREATE INDEX "stores:type:desc_btree" ON "stores"("type" DESC);

-- CreateIndex
CREATE INDEX "stores:created_at:asc_btree" ON "stores"("created_at" ASC);

-- CreateIndex
CREATE INDEX "stores:created_at:desc_btree" ON "stores"("created_at" DESC);

-- CreateIndex
CREATE INDEX "stores:updated_at:asc_btree" ON "stores"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "stores:updated_at:desc_btree" ON "stores"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "stores:owner_id:asc_btree" ON "stores"("owner_id" ASC);

-- CreateIndex
CREATE INDEX "stores:owner_id:desc_btree" ON "stores"("owner_id" DESC);

-- CreateIndex
CREATE INDEX "subscriptions:subscriber_id:asc_btree" ON "subscriptions"("subscriber_id" ASC);

-- CreateIndex
CREATE INDEX "subscriptions:subscriber_id:desc_btree" ON "subscriptions"("subscriber_id" DESC);

-- CreateIndex
CREATE INDEX "subscriptions:subscriber_to_id:asc_btree" ON "subscriptions"("subscriber_to_id" ASC);

-- CreateIndex
CREATE INDEX "subscriptions:subscriber_to_id:desc_btree" ON "subscriptions"("subscriber_to_id" DESC);

-- CreateIndex
CREATE INDEX "subscriptions:created_at:asc_btree" ON "subscriptions"("created_at" ASC);

-- CreateIndex
CREATE INDEX "subscriptions:created_at:desc_btree" ON "subscriptions"("created_at" DESC);

-- CreateIndex
CREATE INDEX "subscriptions:updated_at:asc_btree" ON "subscriptions"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "subscriptions:updated_at:desc_btree" ON "subscriptions"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_subscriber_id_subscriber_to_id_key" ON "subscriptions"("subscriber_id", "subscriber_to_id");

-- CreateIndex
CREATE INDEX "transactions:type:asc_btree" ON "transactions"("type" ASC);

-- CreateIndex
CREATE INDEX "transactions:type:desc_btree" ON "transactions"("type" DESC);

-- CreateIndex
CREATE INDEX "transactions:tag:asc_btree" ON "transactions"("tag" ASC);

-- CreateIndex
CREATE INDEX "transactions:tag:desc_btree" ON "transactions"("tag" DESC);

-- CreateIndex
CREATE INDEX "transactions:walletId:asc_btree" ON "transactions"("wallet_id" ASC);

-- CreateIndex
CREATE INDEX "transactions:walletId:desc_btree" ON "transactions"("wallet_id" DESC);

-- CreateIndex
CREATE INDEX "transactions:user_challenge_progress_id:asc_btree" ON "transactions"("user_challenge_progress_id" ASC);

-- CreateIndex
CREATE INDEX "transactions:user_challenge_progress_id:desc_btree" ON "transactions"("user_challenge_progress_id" DESC);

-- CreateIndex
CREATE INDEX "transactions:created_at:asc_btree" ON "transactions"("created_at" ASC);

-- CreateIndex
CREATE INDEX "transactions:created_at:desc_btree" ON "transactions"("created_at" DESC);

-- CreateIndex
CREATE INDEX "transactions:updated_at:asc_btree" ON "transactions"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "transactions:updated_at:desc_btree" ON "transactions"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "user_challenges_user_id_status_idx" ON "user_challenges"("user_id", "status");

-- CreateIndex
CREATE INDEX "user_challenges:store_challenge_id:asc_btree" ON "user_challenges"("store_challenge_id" ASC);

-- CreateIndex
CREATE INDEX "user_challenges:store_challenge_id:desc_btree" ON "user_challenges"("store_challenge_id" DESC);

-- CreateIndex
CREATE INDEX "user_challenges:progress_duration:asc_btree" ON "user_challenges"("progress_duration" ASC);

-- CreateIndex
CREATE INDEX "user_challenges:progress_duration:desc_btree" ON "user_challenges"("progress_duration" DESC);

-- CreateIndex
CREATE INDEX "user_challenges:progress_amount:asc_btree" ON "user_challenges"("progress_amount" ASC);

-- CreateIndex
CREATE INDEX "user_challenges:progress_amount:desc_btree" ON "user_challenges"("progress_amount" DESC);

-- CreateIndex
CREATE INDEX "user_challenges:completed_at:asc_btree" ON "user_challenges"("completed_at" ASC);

-- CreateIndex
CREATE INDEX "user_challenges:completed_at:desc_btree" ON "user_challenges"("completed_at" DESC);

-- CreateIndex
CREATE INDEX "user_challenges:created_at:asc_btree" ON "user_challenges"("created_at" ASC);

-- CreateIndex
CREATE INDEX "user_challenges:created_at:desc_btree" ON "user_challenges"("created_at" DESC);

-- CreateIndex
CREATE INDEX "user_challenges:updated_at:asc_btree" ON "user_challenges"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "user_challenges:updated_at:desc_btree" ON "user_challenges"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "wallets:type:asc_btree" ON "wallets"("type" ASC);

-- CreateIndex
CREATE INDEX "wallets:type:desc_btree" ON "wallets"("type" DESC);

-- CreateIndex
CREATE INDEX "wallets:created_at:asc_btree" ON "wallets"("created_at" ASC);

-- CreateIndex
CREATE INDEX "wallets:created_at:desc_btree" ON "wallets"("created_at" DESC);

-- CreateIndex
CREATE INDEX "wallets:updated_at:asc_btree" ON "wallets"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "wallets:updated_at:desc_btree" ON "wallets"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "wallets:user_id:asc_btree" ON "wallets"("user_id" ASC);

-- CreateIndex
CREATE INDEX "wallets:user_id:desc_btree" ON "wallets"("user_id" DESC);

-- CreateIndex
CREATE INDEX "wallets:store_id:asc_btree" ON "wallets"("store_id" ASC);

-- CreateIndex
CREATE INDEX "wallets:store_id:desc_btree" ON "wallets"("store_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "users_store_id_key" ON "users"("store_id");

-- CreateIndex
CREATE INDEX "users:roles:gin" ON "users" USING GIN ("roles" array_ops);

-- AddForeignKey
ALTER TABLE "challenge_template_providers" ADD CONSTRAINT "challenge_template_providers_challenge_template_id_fkey" FOREIGN KEY ("challenge_template_id") REFERENCES "challenge_templates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_template_providers" ADD CONSTRAINT "challenge_template_providers_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "challenge_providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_challenges" ADD CONSTRAINT "store_challenges_task_template_id_fkey" FOREIGN KEY ("task_template_id") REFERENCES "challenge_templates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_challenges" ADD CONSTRAINT "store_challenges_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stores" ADD CONSTRAINT "stores_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_subscriber_id_fkey" FOREIGN KEY ("subscriber_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_subscriber_to_id_fkey" FOREIGN KEY ("subscriber_to_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_challenge_progress_id_fkey" FOREIGN KEY ("user_challenge_progress_id") REFERENCES "user_challenges"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_store_challenge_id_fkey" FOREIGN KEY ("store_challenge_id") REFERENCES "store_challenges"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

UPDATE "users" SET "roles" = '{User}';
