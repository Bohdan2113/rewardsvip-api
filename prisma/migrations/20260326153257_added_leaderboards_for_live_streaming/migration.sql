-- CreateEnum
CREATE TYPE "LiveStreamLeaderboardPeriod" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM');

-- CreateTable
CREATE TABLE "live_streams_leaderboards_records" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "order" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL DEFAULT 0,
    "leaderboard_id" INTEGER NOT NULL,
    "user_id" INTEGER,
    "prize_paid" BOOLEAN NOT NULL DEFAULT false,
    "support_ticket_id" INTEGER,

    CONSTRAINT "live_streams_leaderboards_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "live_streams_leaderboard" (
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

    CONSTRAINT "live_streams_leaderboard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "live_streams_leaderboard_prizes" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "leaderboard_id" INTEGER NOT NULL,
    "order" INTEGER NOT NULL,
    "cash" DECIMAL(65,30) NOT NULL,

    CONSTRAINT "live_streams_leaderboard_prizes_pkey" PRIMARY KEY ("leaderboard_id","order")
);

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_leaderboards_records_user_id_key" ON "live_streams_leaderboards_records"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_leaderboards_records_support_ticket_id_key" ON "live_streams_leaderboards_records"("support_ticket_id");

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:created_at:asc_btree" ON "live_streams_leaderboards_records"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:created_at:desc_btree" ON "live_streams_leaderboards_records"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:updated_at:asc_btree" ON "live_streams_leaderboards_records"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:updated_at:desc_btree" ON "live_streams_leaderboards_records"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:prize_paid:asc_btree" ON "live_streams_leaderboards_records"("prize_paid" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:prize_paid:desc_btree" ON "live_streams_leaderboards_records"("prize_paid" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:leaderboard_id:asc_btree" ON "live_streams_leaderboards_records"("leaderboard_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:leaderboard_id:desc_btree" ON "live_streams_leaderboards_records"("leaderboard_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:order:asc_btree" ON "live_streams_leaderboards_records"("order" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboards_records:order:desc_btree" ON "live_streams_leaderboards_records"("order" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_leaderboards_records_leaderboard_id_order_key" ON "live_streams_leaderboards_records"("leaderboard_id", "order");

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_leaderboards_records_leaderboard_id_user_id_key" ON "live_streams_leaderboards_records"("leaderboard_id", "user_id");

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:created_at:asc_btree" ON "live_streams_leaderboard"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:created_at:desc_btree" ON "live_streams_leaderboard"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:updated_at:asc_btree" ON "live_streams_leaderboard"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:updated_at:desc_btree" ON "live_streams_leaderboard"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:started_at:asc_btree" ON "live_streams_leaderboard"("started_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:started_at:desc_btree" ON "live_streams_leaderboard"("started_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:ended_at:asc_btree" ON "live_streams_leaderboard"("ended_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:ended_at:desc_btree" ON "live_streams_leaderboard"("ended_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:name:asc_btree" ON "live_streams_leaderboard"("name" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:name:desc_btree" ON "live_streams_leaderboard"("name" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:name:gin" ON "live_streams_leaderboard" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:period:asc_btree" ON "live_streams_leaderboard"("period" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard:period:desc_btree" ON "live_streams_leaderboard"("period" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:created_at:asc_btree" ON "live_streams_leaderboard_prizes"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:created_at:desc_btree" ON "live_streams_leaderboard_prizes"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:updated_at:asc_btree" ON "live_streams_leaderboard_prizes"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:updated_at:desc_btree" ON "live_streams_leaderboard_prizes"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:leaderboard_id:asc_btree" ON "live_streams_leaderboard_prizes"("leaderboard_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:leaderboard_id:desc_btree" ON "live_streams_leaderboard_prizes"("leaderboard_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:order:asc_btree" ON "live_streams_leaderboard_prizes"("order" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:order:desc_btree" ON "live_streams_leaderboard_prizes"("order" DESC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:cash:asc_btree" ON "live_streams_leaderboard_prizes"("cash" ASC);

-- CreateIndex
CREATE INDEX "live_streams_leaderboard_prizes:cash:desc_btree" ON "live_streams_leaderboard_prizes"("cash" DESC);

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "live_streams_leaderboard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_leaderboard_id_order_fkey" FOREIGN KEY ("leaderboard_id", "order") REFERENCES "live_streams_leaderboard_prizes"("leaderboard_id", "order") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_support_ticket_id_fkey" FOREIGN KEY ("support_ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboard_prizes" ADD CONSTRAINT "live_streams_leaderboard_prizes_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "live_streams_leaderboard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
