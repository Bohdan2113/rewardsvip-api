-- CreateIndex
CREATE INDEX "users_casino_wagers:creator_id_provider_casino_id:btree" ON "users_casino_wagers"("creator_id", "provider", "casino_id");

-- CreateIndex
CREATE INDEX "users_casino_wagers:creator_id_provider_casino_username:btree" ON "users_casino_wagers"("creator_id", "provider", "casino_username");
