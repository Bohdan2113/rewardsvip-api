-- CreateIndex
CREATE INDEX "users:twitch_id:asc_btree" ON "users"("twitch_id" ASC);

-- CreateIndex
CREATE INDEX "users:twitch_id:desc_btree" ON "users"("twitch_id" DESC);
