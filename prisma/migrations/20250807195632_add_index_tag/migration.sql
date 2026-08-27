-- CreateIndex
CREATE INDEX "transactions:tag:asc_btree" ON "transactions"("tag" ASC);

-- CreateIndex
CREATE INDEX "transactions:tag:desc_btree" ON "transactions"("tag" DESC);
