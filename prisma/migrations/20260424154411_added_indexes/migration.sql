-- CreateIndex
CREATE INDEX "live_streams:is_mature:asc_btree" ON "live_streams"("is_mature" ASC);

-- CreateIndex
CREATE INDEX "live_streams:is_mature:desc_btree" ON "live_streams"("is_mature" DESC);

-- CreateIndex
CREATE INDEX "live_streams:is_casino:asc_btree" ON "live_streams"("is_casino" ASC);

-- CreateIndex
CREATE INDEX "live_streams:is_casino:desc_btree" ON "live_streams"("is_casino" DESC);

-- CreateIndex
CREATE INDEX "users:is_approved:asc_btree" ON "users"("is_approved" ASC);

-- CreateIndex
CREATE INDEX "users:is_approved:desc_btree" ON "users"("is_approved" DESC);

-- CreateIndex
CREATE INDEX "users:is_live:asc_btree" ON "users"("is_live" ASC);

-- CreateIndex
CREATE INDEX "users:is_live:desc_btree" ON "users"("is_live" DESC);

-- CreateIndex
CREATE INDEX "users:is_faux:asc_btree" ON "users"("is_faux" ASC);

-- CreateIndex
CREATE INDEX "users:is_faux:desc_btree" ON "users"("is_faux" DESC);
