-- DropForeignKey
ALTER TABLE "live_streams_messages"
DROP CONSTRAINT "live_streams_messages_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_messages"
DROP CONSTRAINT "live_streams_messages_sender_id_creator_id_fkey";

-- DropIndex
DROP INDEX "live_streams_messages:creator_id:btree";

-- AlterTable
ALTER TABLE "live_streams_messages"
RENAME COLUMN "creator_id" TO "creator_i";

ALTER TABLE "live_streams_messages"
RENAME COLUMN "creator_i" TO "creator_id";

-- CreateIndex
CREATE INDEX "live_streams_messages:creator_id:btree" ON "live_streams_messages" ("creator_id");

-- AddForeignKey
ALTER TABLE "live_streams_messages" ADD CONSTRAINT "live_streams_messages_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_messages" ADD CONSTRAINT "live_streams_messages_sender_id_creator_i_fkey" FOREIGN KEY ("sender_id", "creator_id") REFERENCES "live_streams_user_levels" ("user_id", "creator_id") ON DELETE CASCADE ON UPDATE CASCADE;
