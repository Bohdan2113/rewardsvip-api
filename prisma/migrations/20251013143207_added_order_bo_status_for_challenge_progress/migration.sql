-- CreateIndex
CREATE INDEX "user_challenges:status:asc_btree" ON "user_challenges"("status" ASC);

-- CreateIndex
CREATE INDEX "user_challenges:status:desc_btree" ON "user_challenges"("status" ASC);

-- RenameIndex
ALTER INDEX "user_challenges_user_id_status_idx" RENAME TO "user_challenges:user_id_status:asc_btree";
