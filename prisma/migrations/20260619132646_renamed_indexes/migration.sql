-- AlterTable
ALTER TABLE "live_streams_levels" RENAME CONSTRAINT "watch_levels_pkey" TO "live_streams_levels_pkey";

-- AlterTable
ALTER TABLE "live_streams_user_levels" RENAME CONSTRAINT "streamer_watch_points_pkey" TO "live_streams_user_levels_pkey";

-- RenameForeignKey
ALTER TABLE "live_streams_user_levels" RENAME CONSTRAINT "streamer_watch_points_streamer_id_fkey" TO "live_streams_user_levels_creator_id_fkey";

-- RenameForeignKey
ALTER TABLE "live_streams_user_levels" RENAME CONSTRAINT "streamer_watch_points_user_id_fkey" TO "live_streams_user_levels_user_id_fkey";

-- AddForeignKey
ALTER TABLE "live_streams_messages" ADD CONSTRAINT "live_streams_messages_sender_id_creator_id_fkey" FOREIGN KEY ("sender_id", "creator_id") REFERENCES "live_streams_user_levels" ("user_id", "creator_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "watch_levels:created_at:btree"
RENAME TO "live_streams_levels:created_at:btree";

-- RenameIndex
ALTER INDEX "watch_levels:points:btree"
RENAME TO "live_streams_levels:points:btree";

-- RenameIndex
ALTER INDEX "watch_levels:updated_at:btree"
RENAME TO "live_streams_levels:updated_at:btree";

-- RenameIndex
ALTER INDEX "streamer_watch_points:created_at:btree"
RENAME TO "live_streams_user_levels:created_at:btree";

-- RenameIndex
ALTER INDEX "streamer_watch_points:streamer_id:btree"
RENAME TO "live_streams_user_levels:streamer_id:btree";

-- RenameIndex
ALTER INDEX "streamer_watch_points:updated_at:btree"
RENAME TO "live_streams_user_levels:updated_at:btree";

-- RenameIndex
ALTER INDEX "streamer_watch_points:user_id:btree"
RENAME TO "live_streams_user_levels:user_id:btree";

-- RenameIndex
ALTER INDEX "streamer_watch_points_user_id_streamer_id_key"
RENAME TO "live_streams_user_levels_user_id_creator_id_key";
