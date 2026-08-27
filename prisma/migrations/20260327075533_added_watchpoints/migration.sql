/*
Warnings:

- You are about to drop the column `duration` on the `live_streams_leaderboards_records` table. All the data in the column will be lost.
- You are about to drop the column `duration` on the `live_streams_watches` table. All the data in the column will be lost.

*/
DELETE FROM "live_streams_leaderboards";

-- AlterTable
ALTER TABLE "live_streams_leaderboards_records"
DROP COLUMN "duration",
ADD COLUMN "points" DECIMAL(65, 30) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "live_streams_watches"
DROP COLUMN "duration",
ADD COLUMN "points" DECIMAL(65, 30) NOT NULL DEFAULT 1;
