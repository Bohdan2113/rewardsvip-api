-- AlterTable
ALTER TABLE "leaderboards_records" ADD COLUMN     "subscription_referral_id" INTEGER;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_subscription_referral_id_fkey" FOREIGN KEY ("subscription_referral_id") REFERENCES "subscriptions_referrals"("id") ON DELETE SET NULL ON UPDATE CASCADE;
