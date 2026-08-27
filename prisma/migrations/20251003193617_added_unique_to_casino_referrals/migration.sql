/*
  Warnings:

  - A unique constraint covering the columns `[provider,subscription_id]` on the table `subscriptions_referrals` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."subscriptions_referrals_subscription_id_key";

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_referrals_provider_subscription_id_key" ON "subscriptions_referrals"("provider", "subscription_id");
