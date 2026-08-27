-- CreateEnum
CREATE TYPE "LiveStreamMessageSuspense" AS ENUM ('KICK', 'TWITCH', 'INTERNAL');

-- AlterEnum
ALTER TYPE "AdminPermission" ADD VALUE 'LIVE_STREAMS_MAMAGEMENT';

-- AlterEnum
ALTER TYPE "StaffPermission" ADD VALUE 'LIVE_STREAMS_MAMAGEMENT';

-- AlterTable
ALTER TABLE "live_streams_messages" ADD COLUMN     "is_pinned" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "live_streams_bans" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "live_stream_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "banned_until" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "live_streams_bans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "live_streams_bans:created_at:asc_btree" ON "live_streams_bans"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_bans:created_at:desc_btree" ON "live_streams_bans"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_bans:updated_at:asc_btree" ON "live_streams_bans"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_bans:updated_at:desc_btree" ON "live_streams_bans"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_bans:live_stream_id:asc_btree" ON "live_streams_bans"("live_stream_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_bans:live_stream_id:desc_btree" ON "live_streams_bans"("live_stream_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_bans:user_id:asc_btree" ON "live_streams_bans"("user_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_bans:user_id:desc_btree" ON "live_streams_bans"("user_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_bans:banned_until:asc_btree" ON "live_streams_bans"("banned_until" ASC);

-- CreateIndex
CREATE INDEX "live_streams_bans:banned_until:desc_btree" ON "live_streams_bans"("banned_until" DESC);

-- CreateIndex
CREATE INDEX "live_streams_messages:sender_id:asc_btree" ON "live_streams_messages"("sender_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_messages:sender_id:desc_btree" ON "live_streams_messages"("sender_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_messages:is_pinned:asc_btree" ON "live_streams_messages"("is_pinned" ASC);

-- CreateIndex
CREATE INDEX "live_streams_messages:is_pinned:desc_btree" ON "live_streams_messages"("is_pinned" DESC);

-- AddForeignKey
ALTER TABLE "live_streams_bans" ADD CONSTRAINT "live_streams_bans_live_stream_id_fkey" FOREIGN KEY ("live_stream_id") REFERENCES "live_streams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_bans" ADD CONSTRAINT "live_streams_bans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
