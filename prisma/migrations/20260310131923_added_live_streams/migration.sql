/*
  Warnings:

  - You are about to drop the column `ended_at` on the `live_streams` table. All the data in the column will be lost.
  - You are about to drop the column `started_at` on the `live_streams` table. All the data in the column will be lost.
  - You are about to drop the column `tags` on the `live_streams` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[key,provider]` on the table `live_streams` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `provider` to the `live_streams` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "LiveStreamProvider" AS ENUM ('KICK', 'TWITCH');

-- DropIndex
DROP INDEX "live_streams:ended_at:asc_btree";

-- DropIndex
DROP INDEX "live_streams:ended_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams:started_at:asc_btree";

-- DropIndex
DROP INDEX "live_streams:started_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams:tags:gin";

-- DropIndex
DROP INDEX "live_streams_key_key";

-- AlterTable
ALTER TABLE "live_streams" DROP COLUMN "ended_at",
DROP COLUMN "started_at",
DROP COLUMN "tags",
ADD COLUMN     "provider" "LiveStreamProvider" NOT NULL;

-- CreateIndex
CREATE INDEX "live_streams:provider:asc_btree" ON "live_streams"("provider" ASC);

-- CreateIndex
CREATE INDEX "live_streams:provider:desc_btree" ON "live_streams"("provider" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_key_provider_key" ON "live_streams"("key", "provider");
