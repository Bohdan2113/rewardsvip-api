-- DropForeignKey
ALTER TABLE "public"."leaderboards_records" DROP CONSTRAINT "leaderboards_records_leaderboard_id_fkey";

-- CreateIndex
CREATE INDEX "subscriptions_referrals:status:asc_btree" ON "public"."subscriptions_referrals"("status" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_referrals:status:desc_btree" ON "public"."subscriptions_referrals"("status" DESC);

-- AddForeignKey
ALTER TABLE "public"."leaderboards_records" ADD CONSTRAINT "leaderboards_records_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "public"."leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;
