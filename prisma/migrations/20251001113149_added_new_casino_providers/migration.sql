-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CasinoProviderEnum" ADD VALUE 'CLASH';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'GAMDOM';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'OPDUEL';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'LOOTBOX';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'LUXDROP';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'PACKDRAW';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'CSGOEMPIRE';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ProviderEnum" ADD VALUE 'CLASH';
ALTER TYPE "ProviderEnum" ADD VALUE 'GAMDOM';
ALTER TYPE "ProviderEnum" ADD VALUE 'OPDUEL';
ALTER TYPE "ProviderEnum" ADD VALUE 'LOOTBOX';
ALTER TYPE "ProviderEnum" ADD VALUE 'LUXDROP';
ALTER TYPE "ProviderEnum" ADD VALUE 'PACKDRAW';
ALTER TYPE "ProviderEnum" ADD VALUE 'CSGOEMPIRE';
