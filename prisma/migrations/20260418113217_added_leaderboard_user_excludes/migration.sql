-- CreateEnum
CREATE TYPE "LiveStreamLeaderboardExcludeType" AS ENUM ('GLOBAL', 'LEADERBOARD');

-- CreateTable
CREATE TABLE "live_streams_leaderboards_excludes" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "type" "LeaderboardExcludeType" NOT NULL,
    "user_id" INTEGER NOT NULL,
    "leaderboard_id" INTEGER,

    CONSTRAINT "live_streams_leaderboards_excludes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:created_at:asc_btree" ON "live_streams_leaderboards_excludes"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:created_at:desc_btree" ON "live_streams_leaderboards_excludes"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:updated_at:asc_btree" ON "live_streams_leaderboards_excludes"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:updated_at:desc_btree" ON "live_streams_leaderboards_excludes"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:type:asc_btree" ON "live_streams_leaderboards_excludes"("type" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:type:desc_btree" ON "live_streams_leaderboards_excludes"("type" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:user_id:asc_btree" ON "live_streams_leaderboards_excludes"("user_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:user_id:desc_btree" ON "live_streams_leaderboards_excludes"("user_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:leaderboard_id:asc_btree" ON "live_streams_leaderboards_excludes"("leaderboard_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_excludes:leaderboard_id:desc_btree" ON "live_streams_leaderboards_excludes"("leaderboard_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_leaderboards_excludes_leaderboard_id_user_id_key" ON "live_streams_leaderboards_excludes"("leaderboard_id", "user_id");

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_excludes" ADD CONSTRAINT "live_streams_leaderboards_excludes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_excludes" ADD CONSTRAINT "live_streams_leaderboards_excludes_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "live_streams_leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;
