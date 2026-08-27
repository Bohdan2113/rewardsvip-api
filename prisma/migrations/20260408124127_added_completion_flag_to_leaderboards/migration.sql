-- AlterTable
ALTER TABLE "leaderboards" ADD COLUMN     "is_completed" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "live_streams_leaderboards" ADD COLUMN     "is_completed" BOOLEAN NOT NULL DEFAULT false;
