/*
  Warnings:

  - Added the required column `positions_summary_points` to the `leaderboards` table without a default value. This is not possible if the table is not empty.
  - Added the required column `positions_total_count` to the `leaderboards` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."leaderboards" ADD COLUMN     "positions_summary_points" DECIMAL(65,30) NOT NULL DEFAULT 0,
ADD COLUMN     "positions_total_count" INTEGER NOT NULL  DEFAULT 0;

UPDATE "public"."leaderboards" SET positions_total_count = (
  SELECT COUNT(*) FROM "leaderboards_records" WHERE "leaderboards_records"."leaderboard_id" = "leaderboards"."id"
);
UPDATE "public"."leaderboards" SET positions_summary_points = (
  SELECT COALESCE(SUM("prize"), 0) FROM "leaderboards_records" WHERE "leaderboards_records"."leaderboard_id" = "leaderboards"."id"
);

ALTER TABLE "public"."leaderboards" ALTER COLUMN     "positions_summary_points" DROP DEFAULT,
ALTER COLUMN     "positions_total_count" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "leaderboards:positions_summary_points:asc_btree" ON "public"."leaderboards"("positions_summary_points" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:positions_summary_points:desc_btree" ON "public"."leaderboards"("positions_summary_points" DESC);

-- CreateIndex
CREATE INDEX "leaderboards:positions_total_count:asc_btree" ON "public"."leaderboards"("positions_total_count" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:positions_total_count:desc_btree" ON "public"."leaderboards"("positions_total_count" DESC);
