-- AlterTable
ALTER TABLE "live_streams_leaderboards_records" ADD COLUMN     "points_previous" DECIMAL(65,30) NOT NULL DEFAULT 0;