-- CreateEnum
CREATE TYPE "LeaderboardStatus" AS ENUM ('ACTIVE', 'PENDING', 'FINISHED');

-- CreateEnum
CREATE TYPE "LiveStreamLeaderboardStatus" AS ENUM ('ACTIVE', 'PENDING', 'FINISHED');

-- DropIndex
DROP INDEX "leaderboards:is_completed:btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards:is_completed:btree";

-- AlterTable
ALTER TABLE "leaderboards"
ADD COLUMN "status" "LeaderboardStatus" NOT NULL DEFAULT 'PENDING';

UPDATE "leaderboards"
SET
  "status" = 'ACTIVE'
WHERE
  NOW () > "started_at"
  AND NOW () < "ended_at";

UPDATE "leaderboards"
SET
  "status" = 'FINISHED'
WHERE
  NOW () >= "ended_at"
  OR "is_completed" = TRUE;

ALTER TABLE "leaderboards"
DROP COLUMN "is_completed";

-- AlterTable
ALTER TABLE "live_streams_leaderboards"
ADD COLUMN "status" "LiveStreamLeaderboardStatus" NOT NULL DEFAULT 'PENDING';

UPDATE "live_streams_leaderboards"
SET
  "status" = 'ACTIVE'
WHERE
  NOW () > "started_at"
  AND NOW () < "ended_at";

UPDATE "live_streams_leaderboards"
SET
  "status" = 'FINISHED'
WHERE
  NOW () >= "ended_at"
  OR "is_completed" = TRUE;

ALTER TABLE "live_streams_leaderboards"
DROP COLUMN "is_completed";

-- RenameForeignKey
ALTER TABLE "casino_referrals" RENAME CONSTRAINT "casino_referrals_userId_fkey" TO "casino_referrals_user_id_fkey";

-- RenameIndex
ALTER INDEX "casino_referrals_provider_id_userId_key"
RENAME TO "casino_referrals_provider_id_user_id_key";
