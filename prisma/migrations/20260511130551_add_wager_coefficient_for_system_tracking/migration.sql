-- AlterTable
ALTER TABLE "casino_providers" RENAME COLUMN "coefficient" TO "experience_coefficient";
ALTER TABLE "casino_providers" ADD COLUMN "wager_coefficient" DOUBLE PRECISION NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "users_casino_wagers"
ADD COLUMN "wagered_raw" DECIMAL(65, 30);

-- Backfill wagered_raw from wagered for existing rows
UPDATE "users_casino_wagers"
SET
  "wagered_raw" = "wagered";

ALTER TABLE "users_casino_wagers"
ALTER COLUMN "wagered_raw"
SET
  NOT NULL;
