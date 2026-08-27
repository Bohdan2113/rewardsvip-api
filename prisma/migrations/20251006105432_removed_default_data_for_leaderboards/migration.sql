-- AlterTable
ALTER TABLE "leaderboards" ALTER COLUMN "positions_summary_points" DROP DEFAULT,
ALTER COLUMN "positions_total_count" DROP DEFAULT,
ALTER COLUMN "positions_summary_cash" DROP DEFAULT,
ALTER COLUMN "positions_top_cash" DROP DEFAULT,
ALTER COLUMN "positions_top_points" DROP DEFAULT,
ALTER COLUMN "positions_total_wagers" DROP DEFAULT;
