-- AlterTable
ALTER TABLE "live_streams_leaderboards" ADD COLUMN     "creator_id" UUID;

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:creator_id:btree" ON "live_streams_leaderboards"("creator_id");

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards" ADD CONSTRAINT "live_streams_leaderboards_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
