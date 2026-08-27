-- DropIndex
DROP INDEX "live_streams_leaderboards_records:prize_paid:btree";

-- AlterTable
ALTER TABLE "live_streams_leaderboards_records"
ADD COLUMN "status_payment" "CashRewardPaymentStatus" NOT NULL DEFAULT 'PENDING';

UPDATE "live_streams_leaderboards_records"
SET
  "status_payment" = 'COMPLETED'
WHERE
  "prize_paid" = true;

ALTER TABLE "live_streams_leaderboards_records"
DROP COLUMN "prize_paid";

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:status_payment:btree" ON "live_streams_leaderboards_records" ("status_payment");
