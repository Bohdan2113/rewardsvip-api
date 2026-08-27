-- AlterTable
ALTER TABLE "leaderboards_records" ADD COLUMN     "order_previous_updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "live_streams_leaderboards_records" ADD COLUMN     "order_previous_updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
