-- AlterTable
ALTER TABLE "leaderboards_records" ADD COLUMN     "prize_paid" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "leaderboards_records:prize_paid:asc_btree" ON "leaderboards_records"("prize_paid" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_records:prize_paid:desc_btree" ON "leaderboards_records"("prize_paid" DESC);
