/*
  Warnings:

  - You are about to drop the column `key` on the `live_streams` table. All the data in the column will be lost.
  - You are about to drop the column `url` on the `live_streams` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[provider,creator_id,created_at]` on the table `live_streams` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `live_streams` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "live_streams_key_provider_key";

-- AlterTable
ALTER TABLE "live_streams" DROP COLUMN "key",
DROP COLUMN "url",
ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_provider_creator_id_created_at_key" ON "live_streams"("provider", "creator_id", "created_at");
