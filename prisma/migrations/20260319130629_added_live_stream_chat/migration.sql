DELETE FROM "live_streams";

-- CreateEnum
CREATE TYPE "LiveStreamMessageProvider" AS ENUM ('KICK', 'TWITCH');

-- AlterTable
ALTER TABLE "users_oauth_tokens"
ADD COLUMN "account_chat_id" TEXT;

-- CreateTable
CREATE TABLE "live_streams_chat_messages" (
  "id" SERIAL NOT NULL,
  "provider" "LiveStreamProvider" NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "creator_id" INTEGER NOT NULL,
  "external_id" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  CONSTRAINT "live_streams_chat_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:created_at:asc_btree" ON "live_streams_chat_messages" ("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:created_at:desc_btree" ON "live_streams_chat_messages" ("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:updated_at:asc_btree" ON "live_streams_chat_messages" ("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:updated_at:desc_btree" ON "live_streams_chat_messages" ("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:creator_id:asc_btree" ON "live_streams_chat_messages" ("creator_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:creator_id:desc_btree" ON "live_streams_chat_messages" ("creator_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:provider:asc_btree" ON "live_streams_chat_messages" ("provider" ASC);

-- CreateIndex
CREATE INDEX "live_streams_chat_messages:provider:desc_btree" ON "live_streams_chat_messages" ("provider" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_chat_messages_provider_creator_id_created_at_key" ON "live_streams_chat_messages" ("provider", "creator_id", "created_at");

-- AddForeignKey
ALTER TABLE "live_streams_chat_messages" ADD CONSTRAINT "live_streams_chat_messages_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;
