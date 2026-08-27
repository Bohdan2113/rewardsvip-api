-- Rename old enum
ALTER TYPE "UserChallengeProgressPaymentStatus"
RENAME TO "CashRewardPaymentStatus";

-- DropIndex
DROP INDEX "leaderboards_records:prize_paid:btree";

-- AlterTable
ALTER TABLE "leaderboards_records"
ADD COLUMN "status_payment" "CashRewardPaymentStatus" NOT NULL DEFAULT 'PENDING';

-- Migrate prize_paid values to status_payment
UPDATE "leaderboards_records"
SET
  "status_payment" = 'COMPLETED'
WHERE
  "prize_paid" = true;

-- AlterTable
ALTER TABLE "leaderboards_records"
DROP COLUMN "prize_paid";

-- CreateIndex
CREATE INDEX "leaderboards_records:status_payment:btree" ON "leaderboards_records" ("status_payment");
