-- AlterTable
ALTER TABLE "live_streams_leaderboards"
ADD COLUMN "positions_summary_cash" DECIMAL(65, 30) NOT NULL DEFAULT 0,
ADD COLUMN "positions_top_cash" DECIMAL(65, 30) NOT NULL DEFAULT 0,
ADD COLUMN "positions_total_points" DECIMAL(65, 30) NOT NULL DEFAULT 0;

-- Update existing fields, they must be calculated
UPDATE "live_streams_leaderboards"
SET
  "positions_top_cash" = COALESCE(
    (
      SELECT
        MAX("prize"."cash")
      FROM
        "live_streams_leaderboards_prizes" AS "prize"
      WHERE
        "prize"."leaderboard_id" = "live_streams_leaderboards"."id"
    ),
    0
  ),
  "positions_summary_cash" = COALESCE(
    (
      SELECT
        SUM("prize"."cash")
      FROM
        "live_streams_leaderboards_prizes" AS "prize"
      WHERE
        "prize"."leaderboard_id" = "live_streams_leaderboards"."id"
    ),
    0
  ),
  "positions_total_points" = COALESCE(
    (
      SELECT
        SUM("record"."points")
      FROM
        "live_streams_leaderboards_records" AS "record"
      WHERE
        "record"."leaderboard_id" = "live_streams_leaderboards"."id"
    ),
    0
  );

ALTER TABLE "live_streams_leaderboards"
ALTER COLUMN "positions_top_cash"
DROP DEFAULT,
ALTER COLUMN "positions_summary_cash"
DROP DEFAULT;
