/*
Warnings:

- The `status` column on the `notifications` table would be dropped and recreated. This will lead to data loss if there is data in the column.
- Changed the type of `type` on the `notifications` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
DELETE FROM "notifications";

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM (
  'SYS_NEW_LOGIN',
  'SYS_PASSWORD_CHANGED',
  'SYS_EMAIL_CHANGED',
  'SYS_2FA_ENABLED',
  'SYS_2FA_DISABLED',
  'SYS_DATA_EXPORT_READY',
  'STREAM_ONLINE',
  'EVENT_NEW',
  'EVENT_STARTING_SOON',
  'EVENT_UPDATED',
  'EVENT_CANCELED',
  'CHALLENGE_NEW',
  'CHALLENGE_COMPLETE',
  'CHALLENGE_DECLINE',
  'CHALLENGE_CAN_REWARD',
  'CHALLENGE_RESET',
  'CHALLENGE_CLAIM_REMINDER',
  'RAFFLE_NEW',
  'RAFFLE_ENDS_SOON',
  'RAFFLE_WON',
  'RAFFLE_RESULT_POSTED',
  'LEADERBOARD_NEW',
  'LEADERBOARD_ENDS_SOON',
  'LEADERBOARD_PLACEMENT',
  'LEADERBOARD_PRIZE_READY',
  'STORE_ITEM_AVAILABLE',
  'STORE_PURCHASE_CONFIRMED',
  'STORE_FULFILLMENT_UPDATE',
  'CASE_NEW',
  'WAGER_HOLD_RELEASED',
  'WAGER_PROGRAM_CHANGED',
  'SITE_REF_SIGNUP',
  'SITE_REF_JOINED_PROGRAM',
  'CREATOR_REF_CANDIDATE_ACCEPTED',
  'REF_MILESTONE_REACHED',
  'REF_PAYOUT_HOLD_RELEASED',
  'REF_PAYOUT_APPROVED',
  'REF_PAYOUT_SENT',
  'REF_PAYOUT_DENIED',
  'ADMIN_REF_CANDIDATE_QUEUE',
  'ADMIN_PAYOUT_REQUEST_QUEUE',
  'ADMIN_BUDGET_THRESHOLD',
  'ADMIN_RAFFLE_ENDS_SOON',
  'ADMIN_LEADERBOARD_SNAPSHOT_READY',
  'ADMIN_STORE_LOW_STOCK',
  'ADMIN_CUSTOM_DOMAIN_DNS_ISSUE',
  'BILLING_PAYMENT_FAILED',
  'BILLING_RENEWAL_UPCOMING',
  'BILLING_USAGE_THRESHOLD',
  'EXCLUSIVE_OFFERS_NEW',
  'PLATFORM_ANNOUNCEMENT'
);

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('UNREAD', 'READ');

-- AlterTable
ALTER TABLE "notifications"
ADD COLUMN "challenge_id" INTEGER,
ADD COLUMN "event_id" INTEGER,
ADD COLUMN "leaderboard_id" INTEGER,
ADD COLUMN "lootbox_id" INTEGER,
ADD COLUMN "meta" JSONB,
ADD COLUMN "offer_exclusive_id" INTEGER,
ADD COLUMN "raffle_id" INTEGER,
ADD COLUMN "store_id" INTEGER,
ADD COLUMN "store_product_id" INTEGER,
ADD COLUMN "subscription_id" INTEGER,
ADD COLUMN "transaction_id" INTEGER,
DROP COLUMN "type",
ADD COLUMN "type" "NotificationType" NOT NULL,
DROP COLUMN "status",
ADD COLUMN "status" "NotificationStatus" NOT NULL DEFAULT 'UNREAD';

-- DropEnum
DROP TYPE "public"."NotificationsStatus";

-- DropEnum
DROP TYPE "public"."NotificationsType";

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:user_id:asc_btree" ON "notifications" ("user_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:user_id:desc_btree" ON "notifications" ("user_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:order_id:asc_btree" ON "notifications" ("order_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:order_id:desc_btree" ON "notifications" ("order_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:challenge_progress_id:asc_btree" ON "notifications" ("challenge_progress_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:challenge_progress_id:desc_btree" ON "notifications" ("challenge_progress_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:creator_id:asc_btree" ON "notifications" ("creator_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:creator_id:desc_btree" ON "notifications" ("creator_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:event_id:asc_btree" ON "notifications" ("event_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:event_id:desc_btree" ON "notifications" ("event_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:leaderboard_id:asc_btree" ON "notifications" ("leaderboard_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:leaderboard_id:desc_btree" ON "notifications" ("leaderboard_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:raffle_id:asc_btree" ON "notifications" ("raffle_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:raffle_id:desc_btree" ON "notifications" ("raffle_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:store_id:asc_btree" ON "notifications" ("store_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:store_id:desc_btree" ON "notifications" ("store_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:store_product_id:asc_btree" ON "notifications" ("store_product_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:store_product_id:desc_btree" ON "notifications" ("store_product_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:lootbox_id:asc_btree" ON "notifications" ("lootbox_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:lootbox_id:desc_btree" ON "notifications" ("lootbox_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:subscription_id:asc_btree" ON "notifications" ("subscription_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:subscription_id:desc_btree" ON "notifications" ("subscription_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:transaction_id:asc_btree" ON "notifications" ("transaction_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:transaction_id:desc_btree" ON "notifications" ("transaction_id" DESC);

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "leaderboards" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_raffle_id_fkey" FOREIGN KEY ("raffle_id") REFERENCES "store_raffles" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "store_challenges" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "store_products" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "lootboxes" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "subscriptions" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_offer_exclusive_id_fkey" FOREIGN KEY ("offer_exclusive_id") REFERENCES "offers_exclusive" ("id") ON DELETE CASCADE ON UPDATE CASCADE;
