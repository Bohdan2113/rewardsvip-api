-- DropForeignKey
ALTER TABLE "live_streams_messages" DROP CONSTRAINT "live_streams_messages_sender_id_creator_id_fkey";

-- AddForeignKey
ALTER TABLE "live_streams_messages" ADD CONSTRAINT "live_streams_messages_sender_id_creator_id_fkey" FOREIGN KEY ("sender_id", "creator_id") REFERENCES "live_streams_user_levels"("user_id", "creator_id") ON DELETE CASCADE ON UPDATE CASCADE;
