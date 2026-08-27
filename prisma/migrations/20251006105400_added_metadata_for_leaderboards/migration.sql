-- AlterTable
ALTER TABLE "leaderboards" ADD COLUMN     "positions_top_cash" DECIMAL(65,30) NOT NULL DEFAULT 0,
ADD COLUMN     "positions_top_points" DECIMAL(65,30) NOT NULL DEFAULT 0,
ADD COLUMN     "positions_total_wagers" DECIMAL(65,30) NOT NULL DEFAULT 0,
ALTER COLUMN "positions_summary_points" SET DEFAULT 0,
ALTER COLUMN "positions_total_count" SET DEFAULT 0,
ALTER COLUMN "positions_summary_cash" SET DEFAULT 0;
