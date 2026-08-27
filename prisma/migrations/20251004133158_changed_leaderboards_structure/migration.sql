/*
  Warnings:

  - You are about to drop the column `prize` on the `leaderboards_records` table. All the data in the column will be lost.
  - Added the required column `hide_usernames` to the `leaderboards` table without a default value. This is not possible if the table is not empty.
  - Added the required column `positions_summary_cash` to the `leaderboards` table without a default value. This is not possible if the table is not empty.

*/

DELETE FROM "leaderboards";

-- DropIndex
DROP INDEX "public"."leaderboards_records:prize:asc_btree";

-- DropIndex
DROP INDEX "public"."leaderboards_records:prize:desc_btree";

-- AlterTable
ALTER TABLE "leaderboards" ADD COLUMN     "hide_usernames" BOOLEAN NOT NULL,
ADD COLUMN     "positions_summary_cash" DECIMAL(65,30) NOT NULL;

-- AlterTable
ALTER TABLE "leaderboards_records" DROP COLUMN "prize";

-- CreateTable
CREATE TABLE "leaderboard_prizes" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "leaderboard_id" INTEGER NOT NULL,
    "order" INTEGER NOT NULL,
    "cash" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "points" DECIMAL(65,30) NOT NULL DEFAULT 0,

    CONSTRAINT "leaderboard_prizes_pkey" PRIMARY KEY ("leaderboard_id","order")
);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:created_at:asc_btree" ON "leaderboard_prizes"("created_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:created_at:desc_btree" ON "leaderboard_prizes"("created_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:updated_at:asc_btree" ON "leaderboard_prizes"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:updated_at:desc_btree" ON "leaderboard_prizes"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:leaderboard_id:asc_btree" ON "leaderboard_prizes"("leaderboard_id" ASC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:leaderboard_id:desc_btree" ON "leaderboard_prizes"("leaderboard_id" DESC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:order:asc_btree" ON "leaderboard_prizes"("order" ASC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:order:desc_btree" ON "leaderboard_prizes"("order" DESC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:cash:asc_btree" ON "leaderboard_prizes"("cash" ASC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:cash:desc_btree" ON "leaderboard_prizes"("cash" DESC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:points:asc_btree" ON "leaderboard_prizes"("points" ASC);

-- CreateIndex
CREATE INDEX "leaderboard_prizes:points:desc_btree" ON "leaderboard_prizes"("points" DESC);

-- CreateIndex
CREATE INDEX "leaderboards:positions_summary_cash:asc_btree" ON "leaderboards"("positions_summary_cash" ASC);

-- CreateIndex
CREATE INDEX "leaderboards:positions_summary_cash:desc_btree" ON "leaderboards"("positions_summary_cash" DESC);

-- AddForeignKey
ALTER TABLE "leaderboard_prizes" ADD CONSTRAINT "leaderboard_prizes_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_leaderboard_id_order_fkey" FOREIGN KEY ("leaderboard_id", "order") REFERENCES "leaderboard_prizes"("leaderboard_id", "order") ON DELETE CASCADE ON UPDATE CASCADE;
