-- DropIndex
DROP INDEX "store_challenges_store_id_task_template_id_key";

-- CreateIndex
CREATE INDEX "store_challenges:store_id:asc_btree" ON "store_challenges"("store_id" ASC);

-- CreateIndex
CREATE INDEX "store_challenges:store_id:desc_btree" ON "store_challenges"("store_id" DESC);

-- CreateIndex
CREATE INDEX "store_challenges:task_template_id:asc_btree" ON "store_challenges"("task_template_id" ASC);

-- CreateIndex
CREATE INDEX "store_challenges:task_template_id:desc_btree" ON "store_challenges"("task_template_id" DESC);
