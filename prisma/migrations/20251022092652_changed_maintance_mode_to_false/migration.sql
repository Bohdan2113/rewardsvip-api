-- AlterTable
ALTER TABLE "users_settings" ALTER COLUMN "maintance_mode" SET DEFAULT true;

-- CreateIndex
CREATE INDEX "notifications:type:asc_btree" ON "notifications"("type" ASC);

-- CreateIndex
CREATE INDEX "notifications:type:desc_btree" ON "notifications"("type" DESC);
