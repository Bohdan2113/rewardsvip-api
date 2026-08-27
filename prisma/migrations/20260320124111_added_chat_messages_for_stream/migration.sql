/*
  Warnings:

  - You are about to drop the column `creator_id` on the `live_streams_chat_messages` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[provider,live_stream_id,created_at]` on the table `live_streams_chat_messages` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `live_stream_id` to the `live_streams_chat_messages` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `provider` on the `live_streams_chat_messages` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterEnum
ALTER TYPE "LiveStreamMessageProvider" ADD VALUE 'INTERNAL';

-- DropForeignKey
ALTER TABLE "live_streams_chat_messages" DROP CONSTRAINT "live_streams_chat_messages_creator_id_fkey";

-- DropIndex
DROP INDEX "live_streams_chat_messages:creator_id:asc_btree";

-- DropIndex
DROP INDEX "live_streams_chat_messages:creator_id:desc_btree";

-- DropIndex
DROP INDEX "live_streams_chat_messages_provider_creator_id_created_at_key";

-- AlterTable
ALTER TABLE "live_streams_chat_messages" DROP COLUMN "creator_id",
ADD COLUMN     "live_stream_id" INTEGER NOT NULL,
ADD COLUMN     "payload" JSONB,
ADD COLUMN     "sender_id" INTEGER,
DROP COLUMN "provider",
ADD COLUMN     "provider" "LiveStreamMessageProvider" NOT NULL,
ALTER COLUMN "external_id" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:live_stream_id:asc_btree" ON "live_streams_chat_messages"("live_stream_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:live_stream_id:desc_btree" ON "live_streams_chat_messages"("live_stream_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_chat_messages_provider_live_stream_id_created__key" ON "live_streams_chat_messages"("provider", "live_stream_id", "created_at");

-- AddForeignKey
ALTER TABLE "live_streams_chat_messages" ADD CONSTRAINT "live_streams_chat_messages_live_stream_id_fkey" FOREIGN KEY ("live_stream_id") REFERENCES "live_streams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_chat_messages" ADD CONSTRAINT "live_streams_chat_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
