-- CreateIndex
CREATE INDEX "leaderboards_records:leaderboard_id_referral_id:btree" ON "leaderboards_records"("leaderboard_id", "subscription_referral_id");

-- CreateIndex
CREATE INDEX "live_streams_watches:user_id_created_at:btree" ON "live_streams_watches"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "live_streams_watches:live_stream_id_user_id_created_at:btree" ON "live_streams_watches"("live_stream_id", "user_id", "created_at");

-- CreateIndex
CREATE INDEX "lootboxes:user_id_created_at:btree" ON "lootboxes"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "store_challenges:store_id_task_template_id:btree" ON "store_challenges"("store_id", "task_template_id");

-- CreateIndex
CREATE INDEX "transactions:wallet_id_type_created_at:btree" ON "transactions"("wallet_id", "type", "created_at");

-- CreateIndex
CREATE INDEX "user_achievements:user_id_created_at:btree" ON "user_achievements"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "user_achievements:achievement_id_user_id_created_at:btree" ON "user_achievements"("achievement_id", "user_id", "created_at");

-- CreateIndex
CREATE INDEX "user_challenges:user_id_status_created_at:btree" ON "user_challenges"("user_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "user_challenges:store_challenge_id_user_id_status:btree" ON "user_challenges"("store_challenge_id", "user_id", "status");

-- CreateIndex
CREATE INDEX "wallets:type_user_id:btree" ON "wallets"("type", "user_id");

-- CreateIndex
CREATE INDEX "wallets:type_store_id:btree" ON "wallets"("type", "store_id");
