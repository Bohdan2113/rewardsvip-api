-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CasinoProviderEnum" ADD VALUE 'CSGOBIG';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'CSGOGEM';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'PACKRUSH';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'BETBOLT';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'CSGOLD';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'CSBATTLE';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'DUELGP';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'UPGRADER';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'CSGOWIN';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'GLITZ';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'RAZED';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ProviderEnum" ADD VALUE 'CSGOBIG';
ALTER TYPE "ProviderEnum" ADD VALUE 'CSGOGEM';
ALTER TYPE "ProviderEnum" ADD VALUE 'PACKRUSH';
ALTER TYPE "ProviderEnum" ADD VALUE 'BETBOLT';
ALTER TYPE "ProviderEnum" ADD VALUE 'CSGOLD';
ALTER TYPE "ProviderEnum" ADD VALUE 'CSBATTLE';
ALTER TYPE "ProviderEnum" ADD VALUE 'DUELGP';
ALTER TYPE "ProviderEnum" ADD VALUE 'UPGRADER';
ALTER TYPE "ProviderEnum" ADD VALUE 'CSGOWIN';
ALTER TYPE "ProviderEnum" ADD VALUE 'GLITZ';
ALTER TYPE "ProviderEnum" ADD VALUE 'RAZED';

-- AlterTable
ALTER TABLE "users_casino_connections" ADD COLUMN     "api_uid" TEXT;
