-- AlterTable
ALTER TABLE "users" ADD COLUMN     "is_online" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "users:is_online:asc_btree" ON "users"("is_online" ASC);

-- CreateIndex
CREATE INDEX "users:is_online:desc_btree" ON "users"("is_online" DESC);
