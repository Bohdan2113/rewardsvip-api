-- AlterTable
ALTER TABLE "app_tokens" ADD COLUMN     "rate_limit" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "rate_spent" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "app_tokens:rate_limit:asc_btree" ON "app_tokens"("rate_limit" ASC);

-- CreateIndex
CREATE INDEX "app_tokens:rate_limit:desc_btree" ON "app_tokens"("rate_limit" DESC);

-- CreateIndex
CREATE INDEX "app_tokens:rate_spent:asc_btree" ON "app_tokens"("rate_spent" ASC);

-- CreateIndex
CREATE INDEX "app_tokens:rate_spent:desc_btree" ON "app_tokens"("rate_spent" DESC);
