/*
  Warnings:

  - The `rules` column on the `live_streams_leaderboards` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "LiveStreamLeaderboardRule" AS ENUM ('EMAIL_VERIFIED', 'KICK_OR_TWITCH_CONNECTED');

-- AlterTable
ALTER TABLE "live_streams_leaderboards" ADD COLUMN     "is_paused" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "mask_usernames" BOOLEAN NOT NULL DEFAULT false,
DROP COLUMN "rules",
ADD COLUMN     "rules" "LiveStreamLeaderboardRule"[] DEFAULT ARRAY[]::"LiveStreamLeaderboardRule"[];

-- AlterTable
ALTER TABLE "live_streams_leaderboards_records" ADD COLUMN     "username" TEXT;
