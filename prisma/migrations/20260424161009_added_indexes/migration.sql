-- CreateIndex
CREATE INDEX "creators_settings:maintance_mode:asc_btree" ON "creators_settings"("maintance_mode" ASC);

-- CreateIndex
CREATE INDEX "creators_settings:maintance_mode:desc_btree" ON "creators_settings"("maintance_mode" DESC);

-- CreateIndex
CREATE INDEX "live_streams:viewers_count:asc_btree" ON "live_streams"("viewers_count" ASC);

-- CreateIndex
CREATE INDEX "live_streams:viewers_count:desc_btree" ON "live_streams"("viewers_count" DESC);

-- CreateIndex
CREATE INDEX "live_streams_settings:primary:asc_btree" ON "live_streams_settings"("primary" ASC);

-- CreateIndex
CREATE INDEX "live_streams_settings:primary:desc_btree" ON "live_streams_settings"("primary" DESC);
