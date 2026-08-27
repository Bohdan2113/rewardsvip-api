-- CreateIndex
CREATE INDEX "users_casino_wagers:wagered:asc_btree" ON "users_casino_wagers"("wagered" ASC);

-- CreateIndex
CREATE INDEX "users_casino_wagers:wagered:desc_btree" ON "users_casino_wagers"("wagered" DESC);
