/*
Warnings:

- You are about to drop the `casino_providers_categories` table. If the table is not empty, all the data it contains will be lost.
- You are about to drop the `casino_providers_to_categories` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "casino_providers_to_categories"
DROP CONSTRAINT "casino_providers_to_categories_category_id_fkey";

-- DropForeignKey
ALTER TABLE "casino_providers_to_categories"
DROP CONSTRAINT "casino_providers_to_categories_provider_id_fkey";

-- AlterTable
ALTER TABLE "live_streams"
ALTER COLUMN "id"
DROP DEFAULT;

-- AlterTable
ALTER TABLE "live_streams_messages"
ALTER COLUMN "id"
DROP DEFAULT;

-- DropTable
DROP TABLE "casino_providers_categories" CASCADE;

-- DropTable
DROP TABLE "casino_providers_to_categories" CASCADE;

-- DropEnum
DROP TYPE "CasinoProviderCategoryDefault";

-- CreateIndex
CREATE INDEX "live_streams_bans:live_stream_id:asc_btree" ON "live_streams_bans" ("live_stream_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_bans:live_stream_id:desc_btree" ON "live_streams_bans" ("live_stream_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_messages:live_stream_id:asc_btree" ON "live_streams_messages" ("live_stream_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_messages:live_stream_id:desc_btree" ON "live_streams_messages" ("live_stream_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_watches:live_stream_id:asc_btree" ON "live_streams_watches" ("live_stream_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_watches:live_stream_id:desc_btree" ON "live_streams_watches" ("live_stream_id" DESC);
