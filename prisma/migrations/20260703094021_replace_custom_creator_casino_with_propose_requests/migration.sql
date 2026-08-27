BEGIN;

-- Delete custom creator casino records from the "casino_providers"
DELETE FROM "casino_providers"
WHERE
  "creator_id" IS NOT NULL
  OR "provider" IS NULL;

-- DropForeignKey
ALTER TABLE "casino_providers"
DROP CONSTRAINT "casino_providers_creator_id_fkey";

-- DropIndex
DROP INDEX "casino_providers:creator_id:btree";

-- DropIndex
DROP INDEX "casino_providers_creator_id_name_key";

-- AlterTable
ALTER TABLE "casino_providers"
DROP COLUMN "creator_id",
ALTER COLUMN "provider"
SET
  NOT NULL;

-- AlterTable
ALTER TABLE "challenge_providers"
DROP COLUMN "provider_type";

-- DropEnum
DROP TYPE "ProviderType";

-- CreateEnum
CREATE TYPE "CasinoProviderProposeStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "casino_providers_propose" (
  "id" UUID NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "name" TEXT NOT NULL,
  "type" "CasinoProviderTypeEnum" NOT NULL DEFAULT 'CASINO',
  "platform_url" TEXT,
  "status" "CasinoProviderProposeStatus" NOT NULL DEFAULT 'PENDING',
  "creator_id" UUID NOT NULL,
  CONSTRAINT "casino_providers_propose_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "casino_providers_propose:created_at:btree" ON "casino_providers_propose" ("created_at");

-- CreateIndex
CREATE INDEX "casino_providers_propose:updated_at:btree" ON "casino_providers_propose" ("updated_at");

-- CreateIndex
CREATE INDEX "casino_providers_propose:status:btree" ON "casino_providers_propose" ("status");

-- CreateIndex
CREATE INDEX "casino_providers_propose:name:gin_trgm" ON "casino_providers_propose" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "casino_providers_propose:type:btree" ON "casino_providers_propose" ("type");

-- CreateIndex
CREATE INDEX "casino_providers_propose:creator_id:btree" ON "casino_providers_propose" ("creator_id");

-- CreateIndex
CREATE INDEX "casino_providers_propose:creator_id_status:btree" ON "casino_providers_propose" ("creator_id", "status");

-- AddForeignKey
ALTER TABLE "casino_providers_propose" ADD CONSTRAINT "casino_providers_propose_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
