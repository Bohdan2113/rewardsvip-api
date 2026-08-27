/*
  Warnings:

  - The values [GLITZ] on the enum `CasinoProviderEnum` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "CasinoProviderEnum_new" AS ENUM ('STAKE', 'CLASH', 'GAMDOM', 'OPDUEL', 'SHUFFLE', 'LOOTBOX', 'LUXDROP', 'PACKDRAW', 'CSGOEMPIRE', 'FLAGMAN', 'STAKE_US', 'VAVADA', 'ROOBET', 'ROLLBIT', 'BC_GAME', 'RAINBET', 'CHIPS', 'THRILL', 'YEET', 'GOATED', 'FIVE_HUNDRED', 'MONKEY_TILT', 'BLOCKBET', 'JACKPOT_BET', 'GAMBA', 'CASES_GG', 'CSGO_ROLL', 'CSGOBIG', 'CSGOGEM', 'PACKRUSH', 'BETBOLT', 'CSGOLD', 'CSBATTLE', 'DUELGP', 'UPGRADER', 'CSGOWIN', 'RAZED');
ALTER TABLE "casino_providers" ALTER COLUMN "provider" TYPE "CasinoProviderEnum_new" USING ("provider"::text::"CasinoProviderEnum_new");
ALTER TYPE "CasinoProviderEnum" RENAME TO "CasinoProviderEnum_old";
ALTER TYPE "CasinoProviderEnum_new" RENAME TO "CasinoProviderEnum";
DROP TYPE "public"."CasinoProviderEnum_old";
COMMIT;
