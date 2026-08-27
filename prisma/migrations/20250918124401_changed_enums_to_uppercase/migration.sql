/*
  Warnings:

  - The values [Kick,Google,Discord,Twitch,Steam,Local,Other,Stake,Shuffle] on the enum `ProviderEnum` will be removed. If these variants are still used in the database, this will fail.
  - The values [User,Admin,Creator] on the enum `UserRole` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
ALTER TYPE "public"."CasinoProviderEnum" ADD VALUE 'SHUFFLE';

-- AlterEnum
BEGIN;
ALTER TABLE "public"."app_tokens" ALTER COLUMN "provider" TYPE TEXT;
UPDATE "public"."app_tokens" SET "provider" = UPPER("provider");

ALTER TABLE "public"."challenge_providers" ALTER COLUMN "type" TYPE TEXT;
UPDATE "public"."challenge_providers" SET "type" = UPPER("type");

ALTER TABLE "public"."events" ALTER COLUMN "provider" TYPE TEXT;
UPDATE "public"."events" SET "provider" = UPPER("provider");

ALTER TABLE "public"."notifications" ALTER COLUMN "provider" TYPE TEXT;
UPDATE "public"."notifications" SET "provider" = UPPER("provider");

ALTER TABLE "public"."users_oauth_tokens" ALTER COLUMN "provider" TYPE TEXT;
UPDATE "public"."users_oauth_tokens" SET "provider" = UPPER("provider");

CREATE TYPE "public"."ProviderEnum_new" AS ENUM ('LOCAL', 'KICK', 'GOOGLE', 'DISCORD', 'TWITCH', 'STEAM', 'OTHER', 'STAKE', 'SHUFFLE');
ALTER TABLE "public"."app_tokens" ALTER COLUMN "provider" TYPE "public"."ProviderEnum_new" USING ("provider"::text::"public"."ProviderEnum_new");
ALTER TABLE "public"."challenge_providers" ALTER COLUMN "type" TYPE "public"."ProviderEnum_new" USING ("type"::text::"public"."ProviderEnum_new");
ALTER TABLE "public"."events" ALTER COLUMN "provider" TYPE "public"."ProviderEnum_new" USING ("provider"::text::"public"."ProviderEnum_new");
ALTER TABLE "public"."notifications" ALTER COLUMN "provider" TYPE "public"."ProviderEnum_new" USING ("provider"::text::"public"."ProviderEnum_new");
ALTER TABLE "public"."users_oauth_tokens" ALTER COLUMN "provider" TYPE "public"."ProviderEnum_new" USING ("provider"::text::"public"."ProviderEnum_new");
ALTER TYPE "public"."ProviderEnum" RENAME TO "ProviderEnum_old";
ALTER TYPE "public"."ProviderEnum_new" RENAME TO "ProviderEnum";
DROP TYPE "public"."ProviderEnum_old";
COMMIT;

-- AlterEnum
BEGIN;
ALTER TABLE "public"."users" ALTER COLUMN "roles" TYPE TEXT[];
UPDATE "public"."users" SET "roles" = (SELECT array_agg(upper(role)) FROM unnest("roles") AS role);

CREATE TYPE "public"."UserRole_new" AS ENUM ('USER', 'ADMIN', 'CREATOR');
ALTER TABLE "public"."users" ALTER COLUMN "roles" TYPE "public"."UserRole_new"[] USING ("roles"::text::"public"."UserRole_new"[]);
ALTER TYPE "public"."UserRole" RENAME TO "UserRole_old";
ALTER TYPE "public"."UserRole_new" RENAME TO "UserRole";
DROP TYPE "public"."UserRole_old";
COMMIT;
