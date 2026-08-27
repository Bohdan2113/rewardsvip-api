/*
  Warnings:

  - You are about to drop the `live_streams_leaderboard` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `live_streams_leaderboard_prizes` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "live_streams_leaderboard_prizes" DROP CONSTRAINT "live_streams_leaderboard_prizes_leaderboard_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_leaderboards_records" DROP CONSTRAINT "live_streams_leaderboards_records_leaderboard_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_leaderboards_records" DROP CONSTRAINT "live_streams_leaderboards_records_leaderboard_id_order_fkey";

-- DropTable
DROP TABLE "live_streams_leaderboard";

-- DropTable
DROP TABLE "live_streams_leaderboard_prizes";

-- CreateTable
CREATE TABLE "live_streams_leaderboards" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "started_at" TIMESTAMP(3) NOT NULL,
    "ended_at" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "rules" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "period" "LiveStreamLeaderboardPeriod" NOT NULL,
    "positions_total_count" INTEGER NOT NULL DEFAULT 0,
    "auto_recreate" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "live_streams_leaderboards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "live_streams_leaderboards_prizes" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "leaderboard_id" INTEGER NOT NULL,
    "order" INTEGER NOT NULL,
    "cash" DECIMAL(65,30) NOT NULL,

    CONSTRAINT "live_streams_leaderboards_prizes_pkey" PRIMARY KEY ("leaderboard_id","order")
);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:created_at:asc_btree" ON "live_streams_leaderboards"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:created_at:desc_btree" ON "live_streams_leaderboards"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:updated_at:asc_btree" ON "live_streams_leaderboards"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:updated_at:desc_btree" ON "live_streams_leaderboards"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:started_at:asc_btree" ON "live_streams_leaderboards"("started_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:started_at:desc_btree" ON "live_streams_leaderboards"("started_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:ended_at:asc_btree" ON "live_streams_leaderboards"("ended_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:ended_at:desc_btree" ON "live_streams_leaderboards"("ended_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:name:asc_btree" ON "live_streams_leaderboards"("name" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:name:desc_btree" ON "live_streams_leaderboards"("name" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:name:gin" ON "live_streams_leaderboards" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:period:asc_btree" ON "live_streams_leaderboards"("period" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:period:desc_btree" ON "live_streams_leaderboards"("period" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:created_at:asc_btree" ON "live_streams_leaderboards_prizes"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:created_at:desc_btree" ON "live_streams_leaderboards_prizes"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:updated_at:asc_btree" ON "live_streams_leaderboards_prizes"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:updated_at:desc_btree" ON "live_streams_leaderboards_prizes"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:leaderboard_id:asc_btree" ON "live_streams_leaderboards_prizes"("leaderboard_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:leaderboard_id:desc_btree" ON "live_streams_leaderboards_prizes"("leaderboard_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:order:asc_btree" ON "live_streams_leaderboards_prizes"("order" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:order:desc_btree" ON "live_streams_leaderboards_prizes"("order" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:cash:asc_btree" ON "live_streams_leaderboards_prizes"("cash" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_prizes:cash:desc_btree" ON "live_streams_leaderboards_prizes"("cash" DESC);

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "live_streams_leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_leaderboard_id_order_fkey" FOREIGN KEY ("leaderboard_id", "order") REFERENCES "live_streams_leaderboards_prizes"("leaderboard_id", "order") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_prizes" ADD CONSTRAINT "live_streams_leaderboards_prizes_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "live_streams_leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;
