-- CreateIndex
CREATE INDEX "notifications:order_id:asc_btree" ON "notifications"("order_id" ASC);

-- CreateIndex
CREATE INDEX "notifications:order_id:desc_btree" ON "notifications"("order_id" ASC);

-- CreateIndex
CREATE INDEX "raffle:prize_id:asc_btree" ON "store_raffles"("prize_id" ASC);

-- CreateIndex
CREATE INDEX "raffle:prize_id:desc_btree" ON "store_raffles"("prize_id" DESC);

-- CreateIndex
CREATE INDEX "transactions:order_id:asc_btree" ON "transactions"("order_id" ASC);

-- CreateIndex
CREATE INDEX "transactions:order_id:desc_btree" ON "transactions"("order_id" DESC);
