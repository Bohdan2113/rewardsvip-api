-- AlterTable
ALTER TABLE "public"."events" ADD COLUMN     "image_url" TEXT,
ADD COLUMN     "provider" "public"."ProviderEnum",
ADD COLUMN     "rewards_tokens" DECIMAL(65,30);

-- CreateIndex
CREATE INDEX "events:platform:asc_btree" ON "public"."events"("provider" ASC);

-- CreateIndex
CREATE INDEX "events:platform:desc_btree" ON "public"."events"("provider" DESC);
