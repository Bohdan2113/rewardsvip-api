/*
Warnings:

- You are about to drop the column `contact` on the `waitlist` table. All the data in the column will be lost.

*/
DELETE FROM "waitlist";

-- AlterTable
ALTER TABLE "waitlist"
DROP COLUMN "contact",
ADD COLUMN "kick_username" TEXT,
ADD COLUMN "twitch_username" TEXT,
ADD COLUMN "youtube_username" TEXT;
