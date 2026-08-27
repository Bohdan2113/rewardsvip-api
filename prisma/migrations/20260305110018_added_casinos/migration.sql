-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CasinoProviderEnum" ADD VALUE 'FLAGMAN';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'STAKE_US';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'VAVADA';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'ROOBET';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'ROLLBIT';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'BC_GAME';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'RAINBET';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'CHIPS';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'THRILL';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'YEET';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'GOATED';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'FIVE_HUNDRED';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'MONKEY_TILT';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'BLOCKBET';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'JACKPOT_BET';
ALTER TYPE "CasinoProviderEnum" ADD VALUE 'GAMBA';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ProviderEnum" ADD VALUE 'FLAGMAN';
ALTER TYPE "ProviderEnum" ADD VALUE 'STAKE_US';
ALTER TYPE "ProviderEnum" ADD VALUE 'VAVADA';
ALTER TYPE "ProviderEnum" ADD VALUE 'ROOBET';
ALTER TYPE "ProviderEnum" ADD VALUE 'ROLLBIT';
ALTER TYPE "ProviderEnum" ADD VALUE 'BC_GAME';
ALTER TYPE "ProviderEnum" ADD VALUE 'RAINBET';
ALTER TYPE "ProviderEnum" ADD VALUE 'CHIPS';
ALTER TYPE "ProviderEnum" ADD VALUE 'THRILL';
ALTER TYPE "ProviderEnum" ADD VALUE 'YEET';
ALTER TYPE "ProviderEnum" ADD VALUE 'GOATED';
ALTER TYPE "ProviderEnum" ADD VALUE 'FIVE_HUNDRED';
ALTER TYPE "ProviderEnum" ADD VALUE 'MONKEY_TILT';
ALTER TYPE "ProviderEnum" ADD VALUE 'BLOCKBET';
ALTER TYPE "ProviderEnum" ADD VALUE 'JACKPOT_BET';
ALTER TYPE "ProviderEnum" ADD VALUE 'GAMBA';
