/*
  Warnings:

  - The values [OPDUEL] on the enum `CasinoProviderEnum` will be removed. If these variants are still used in the database, this will fail.
  - The values [OPDUEL] on the enum `ProviderEnum` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "CasinoProviderEnum_new" AS ENUM ('STAKE', 'CLASH', 'GAMDOM', 'SHUFFLE', 'LOOTBOX', 'LUXDROP', 'PACKDRAW', 'CSGOEMPIRE', 'FLAGMAN', 'VAVADA', 'ROOBET', 'ROLLBIT', 'BC_GAME', 'RAINBET', 'CHIPS', 'THRILL', 'YEET', 'GOATED', 'FIVE_HUNDRED', 'MONKEY_TILT', 'BLOCKBET', 'JACKPOT_BET', 'GAMBA', 'CASES_GG', 'CSGO_ROLL', 'CSGOBIG', 'CSGOGEM', 'PACKRUSH', 'BETBOLT', 'CSGOLD', 'CSBATTLE', 'DUELGP', 'UPGRADER', 'CSGOWIN', 'RAZED');
ALTER TABLE "casino_providers" ALTER COLUMN "provider" TYPE "CasinoProviderEnum_new" USING ("provider"::text::"CasinoProviderEnum_new");
ALTER TYPE "CasinoProviderEnum" RENAME TO "CasinoProviderEnum_old";
ALTER TYPE "CasinoProviderEnum_new" RENAME TO "CasinoProviderEnum";
DROP TYPE "public"."CasinoProviderEnum_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "ProviderEnum_new" AS ENUM ('LOCAL', 'KICK', 'GOOGLE', 'DISCORD', 'TWITCH', 'STEAM', 'STAKE', 'CLASH', 'GAMDOM', 'SHUFFLE', 'LOOTBOX', 'LUXDROP', 'PACKDRAW', 'CSGOEMPIRE', 'FLAGMAN', 'VAVADA', 'ROOBET', 'ROLLBIT', 'BC_GAME', 'RAINBET', 'CHIPS', 'THRILL', 'YEET', 'GOATED', 'FIVE_HUNDRED', 'MONKEY_TILT', 'BLOCKBET', 'JACKPOT_BET', 'GAMBA', 'CASES_GG', 'CSGO_ROLL', 'CSGOBIG', 'CSGOGEM', 'PACKRUSH', 'BETBOLT', 'CSGOLD', 'CSBATTLE', 'DUELGP', 'UPGRADER', 'CSGOWIN', 'GLITZ', 'RAZED', 'OTHER');
ALTER TABLE "app_tokens" ALTER COLUMN "provider" TYPE "ProviderEnum_new" USING ("provider"::text::"ProviderEnum_new");
ALTER TABLE "events" ALTER COLUMN "provider" TYPE "ProviderEnum_new" USING ("provider"::text::"ProviderEnum_new");
ALTER TABLE "notifications" ALTER COLUMN "provider" TYPE "ProviderEnum_new" USING ("provider"::text::"ProviderEnum_new");
ALTER TABLE "users_oauth_tokens" ALTER COLUMN "provider" TYPE "ProviderEnum_new" USING ("provider"::text::"ProviderEnum_new");
ALTER TYPE "ProviderEnum" RENAME TO "ProviderEnum_old";
ALTER TYPE "ProviderEnum_new" RENAME TO "ProviderEnum";
DROP TYPE "public"."ProviderEnum_old";
COMMIT;
