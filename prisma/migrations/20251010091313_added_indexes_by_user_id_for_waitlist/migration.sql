-- CreateIndex
CREATE INDEX "waitlist:user_id:asc_btree" ON "waitlist"("user_id" ASC);

-- CreateIndex
CREATE INDEX "waitlist:user_id:desc_btree" ON "waitlist"("user_id" DESC);

-- CreateIndex
CREATE INDEX "waitlist:kick_username:gin" ON "waitlist" USING GIN ("kick_username" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "waitlist:twitch_username:gin" ON "waitlist" USING GIN ("twitch_username" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "waitlist:youtube_username:gin" ON "waitlist" USING GIN ("youtube_username" gin_trgm_ops);
