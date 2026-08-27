-- AlterTable
ALTER TABLE "casino_providers" ALTER COLUMN "provider" TYPE CITEXT USING "provider"::text;

-- AlterTable
ALTER TABLE "casino_providers" ALTER COLUMN "name" TYPE CITEXT USING "name"::text;

-- DropEnum
DROP TYPE "CasinoProviderEnum";
