-- CreateEnum
CREATE TYPE "LeaderboardPeriod" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM');

-- AlterTable
ALTER TABLE "leaderboards"
ADD COLUMN "period" "LeaderboardPeriod" NOT NULL DEFAULT 'CUSTOM';

ALTER TABLE "leaderboards"
ALTER COLUMN "period"
DROP DEFAULT;
