-- CreateEnum
CREATE TYPE "CasinoProviderStatus" AS ENUM ('OPERATIONAL', 'DEGRADED');

-- AlterTable
ALTER TABLE "casino_providers" ADD COLUMN     "status" "CasinoProviderStatus" NOT NULL DEFAULT 'OPERATIONAL';
