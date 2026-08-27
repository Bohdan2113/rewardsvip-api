DROP MATERIALIZED VIEW IF EXISTS users_statistics;

DROP MATERIALIZED VIEW IF EXISTS creators_statistics;

DROP MATERIALIZED VIEW IF EXISTS subscriptions_statistics;

-- DropForeignKey
ALTER TABLE "leaderboards_excludes"
DROP CONSTRAINT "leaderboards_excludes_provider_id_casino_username_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards_records"
DROP CONSTRAINT "leaderboards_records_provider_id_casino_username_fkey";

-- DropForeignKey
ALTER TABLE "subscriptions_referrals"
DROP CONSTRAINT "subscriptions_referrals_provider_id_casino_username_fkey";

-- DropForeignKey
ALTER TABLE "users_casino_wagers"
DROP CONSTRAINT "users_casino_wagers_provider_id_casino_username_fkey";

-- AlterTable
ALTER TABLE "casino_referrals"
ALTER COLUMN "casino_id"
SET
  DATA TYPE CITEXT,
ALTER COLUMN "casino_username"
SET
  DATA TYPE CITEXT;

-- AlterTable
ALTER TABLE "leaderboards_excludes"
ALTER COLUMN "casino_username"
SET
  DATA TYPE CITEXT;

-- AlterTable
ALTER TABLE "leaderboards_records"
ALTER COLUMN "casino_username"
SET
  DATA TYPE CITEXT;

-- AlterTable
ALTER TABLE "subscriptions_referrals"
ALTER COLUMN "casino_username"
SET
  DATA TYPE CITEXT;

-- AlterTable
ALTER TABLE "users_casino_wagers"
ALTER COLUMN "casino_username"
SET
  DATA TYPE CITEXT;

-- AddForeignKey
ALTER TABLE "leaderboards_excludes" ADD CONSTRAINT "leaderboards_excludes_provider_id_casino_username_fkey" FOREIGN KEY ("provider_id", "casino_username") REFERENCES "casino_referrals" ("provider_id", "casino_username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_provider_id_casino_username_fkey" FOREIGN KEY ("provider_id", "casino_username") REFERENCES "casino_referrals" ("provider_id", "casino_username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions_referrals" ADD CONSTRAINT "subscriptions_referrals_provider_id_casino_username_fkey" FOREIGN KEY ("provider_id", "casino_username") REFERENCES "casino_referrals" ("provider_id", "casino_username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_provider_id_casino_username_fkey" FOREIGN KEY ("provider_id", "casino_username") REFERENCES "casino_referrals" ("provider_id", "casino_username") ON DELETE CASCADE ON UPDATE CASCADE;
