-- AlterTable
ALTER TABLE "live_streams_leaderboards_excludes" ADD COLUMN     "creator_id" UUID;

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:creator_id:asc_btree" ON "live_streams_leaderboards_excludes"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:creator_id:desc_btree" ON "live_streams_leaderboards_excludes"("creator_id" DESC);

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_excludes" ADD CONSTRAINT "live_streams_leaderboards_excludes_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
