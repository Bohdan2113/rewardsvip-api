/*
  Warnings:

  - You are about to drop the `live_streams_chat_messages` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "live_streams_chat_messages" DROP CONSTRAINT "live_streams_chat_messages_live_stream_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_chat_messages" DROP CONSTRAINT "live_streams_chat_messages_sender_id_fkey";

-- DropTable
DROP TABLE "live_streams_chat_messages";

-- CreateTable
CREATE TABLE "live_streams_messages" (
    "id" SERIAL NOT NULL,
    "external_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "live_stream_id" INTEGER NOT NULL,
    "sender_id" INTEGER,
    "provider" "LiveStreamMessageProvider" NOT NULL,
    "message" TEXT NOT NULL,
    "payload" JSONB,

    CONSTRAINT "live_streams_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "live_streams_messages:created_at:asc_btree" ON "live_streams_messages"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_messages:created_at:desc_btree" ON "live_streams_messages"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_messages:updated_at:asc_btree" ON "live_streams_messages"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_messages:updated_at:desc_btree" ON "live_streams_messages"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_messages:live_stream_id:asc_btree" ON "live_streams_messages"("live_stream_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_messages:live_stream_id:desc_btree" ON "live_streams_messages"("live_stream_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_messages:provider:asc_btree" ON "live_streams_messages"("provider" ASC);

-- CreateIndex
CREATE INDEX "live_streams_messages:provider:desc_btree" ON "live_streams_messages"("provider" DESC);

-- AddForeignKey
ALTER TABLE "live_streams_messages" ADD CONSTRAINT "live_streams_messages_live_stream_id_fkey" FOREIGN KEY ("live_stream_id") REFERENCES "live_streams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_messages" ADD CONSTRAINT "live_streams_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
