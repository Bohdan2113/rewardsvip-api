-- CreateEnum
CREATE TYPE "public"."SubscriptionRefferalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "public"."CasinoProviderEnum" AS ENUM ('STAKE');

-- AlterTable
ALTER TABLE "public"."staffs" ADD COLUMN     "last_login_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "public"."subscriptions_referrals" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "provider" "public"."CasinoProviderEnum" NOT NULL,
    "status" "public"."SubscriptionRefferalStatus" NOT NULL DEFAULT 'PENDING',
    "account_id" TEXT,
    "account_username" TEXT NOT NULL,
    "subscription_id" INTEGER NOT NULL,

    CONSTRAINT "subscriptions_referrals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."users_casino_connections" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "provider" "public"."CasinoProviderEnum" NOT NULL,
    "api_token" TEXT NOT NULL,
    "refferal_code" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "users_casino_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."users_casino_wagers" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "provider" "public"."CasinoProviderEnum" NOT NULL,
    "wagered" DECIMAL(65,30) NOT NULL,
    "account_id" TEXT,
    "account_username" TEXT,
    "user_id" INTEGER NOT NULL,
    "referral_id" INTEGER NOT NULL,

    CONSTRAINT "users_casino_wagers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_referrals_subscription_id_key" ON "public"."subscriptions_referrals"("subscription_id");

-- CreateIndex
CREATE INDEX "subscriptions_referrals:subscription_id:asc_btree" ON "public"."subscriptions_referrals"("subscription_id" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:subscription_id:desc_btree" ON "public"."subscriptions_referrals"("subscription_id" DESC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:created_at:asc_btree" ON "public"."subscriptions_referrals"("created_at" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:created_at:desc_btree" ON "public"."subscriptions_referrals"("created_at" DESC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:updated_at:asc_btree" ON "public"."subscriptions_referrals"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:updated_at:desc_btree" ON "public"."subscriptions_referrals"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:provider:asc_btree" ON "public"."subscriptions_referrals"("provider" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:provider:desc_btree" ON "public"."subscriptions_referrals"("provider" DESC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:status:asc_btree" ON "public"."subscriptions_referrals"("status" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:status:desc_btree" ON "public"."subscriptions_referrals"("status" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "users_casino_connections_api_token_key" ON "public"."users_casino_connections"("api_token");

-- CreateIndex
CREATE UNIQUE INDEX "users_casino_connections_refferal_code_key" ON "public"."users_casino_connections"("refferal_code");

-- CreateIndex
CREATE INDEX "users_casino_connections:created_at:asc_btree" ON "public"."users_casino_connections"("created_at" ASC);

-- CreateIndex
CREATE INDEX "users_casino_connections:created_at:desc_btree" ON "public"."users_casino_connections"("created_at" DESC);

-- CreateIndex
CREATE INDEX "users_casino_connections:updated_at:asc_btree" ON "public"."users_casino_connections"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "users_casino_connections:updated_at:desc_btree" ON "public"."users_casino_connections"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "users_casino_connections:user_id:asc_btree" ON "public"."users_casino_connections"("user_id" ASC);

-- CreateIndex
CREATE INDEX "users_casino_connections:user_id:desc_btree" ON "public"."users_casino_connections"("user_id" DESC);

-- CreateIndex
CREATE INDEX "users_casino_connections:provider:asc_btree" ON "public"."users_casino_connections"("provider" ASC);

-- CreateIndex
CREATE INDEX "users_casino_connections:provider:desc_btree" ON "public"."users_casino_connections"("provider" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "users_casino_connections_user_id_provider_key" ON "public"."users_casino_connections"("user_id", "provider");

-- CreateIndex
CREATE INDEX "users_casino_wagers:created_at:asc_btree" ON "public"."users_casino_wagers"("created_at" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:created_at:desc_btree" ON "public"."users_casino_wagers"("created_at" DESC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:updated_at:asc_btree" ON "public"."users_casino_wagers"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:updated_at:desc_btree" ON "public"."users_casino_wagers"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:user_id:asc_btree" ON "public"."users_casino_wagers"("user_id" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:user_id:desc_btree" ON "public"."users_casino_wagers"("user_id" DESC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:referral_id:asc_btree" ON "public"."users_casino_wagers"("referral_id" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:referral_id:desc_btree" ON "public"."users_casino_wagers"("referral_id" DESC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:provider:asc_btree" ON "public"."users_casino_wagers"("provider" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:provider:desc_btree" ON "public"."users_casino_wagers"("provider" DESC);

-- AddForeignKey
ALTER TABLE "public"."subscriptions_referrals" ADD CONSTRAINT "subscriptions_referrals_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."subscriptions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."users_casino_connections" ADD CONSTRAINT "users_casino_connections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_referral_id_fkey" FOREIGN KEY ("referral_id") REFERENCES "public"."subscriptions_referrals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
