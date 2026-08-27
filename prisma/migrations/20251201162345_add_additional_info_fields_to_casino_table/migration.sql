-- CreateEnum
CREATE TYPE "CasinoProviderTypeEnum" AS ENUM ('CASINO', 'CASES');

-- AlterTable
ALTER TABLE "casino_providers" ADD COLUMN     "platform_url" TEXT,
ADD COLUMN     "short_code" TEXT,
ADD COLUMN     "type" "CasinoProviderTypeEnum" NOT NULL DEFAULT 'CASINO';

-- CreateIndex
CREATE INDEX "casino_providers:short_code:gin" ON "casino_providers" USING GIN ("short_code" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "casino_providers:type:asc_btree" ON "casino_providers"("type" ASC);

-- CreateIndex
CREATE INDEX "casino_providers:type:desc_btree" ON "casino_providers"("type" DESC);
