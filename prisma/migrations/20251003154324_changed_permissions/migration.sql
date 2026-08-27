/*
  Warnings:

  - The values [LEADERBOARDS_MANEGEMENT,ACHIEVEMENTS_MANEGEMENT] on the enum `StaffPermission` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
DELETE FROM "staffs";
CREATE TYPE "StaffPermission_new" AS ENUM ('LEADERBOARDS_MANAGEMENT', 'ACHIEVEMENTS_MANAGEMENT', 'CHALLENGES_MANAGEMENT', 'DASHBOARDS_MANAGEMENT', 'LOOTBOXES_MANAGEMENT', 'SETTINGS_MANAGEMENT', 'RAFFLES_MANAGEMENT', 'REWARDS_MANAGEMENT', 'TICKETS_MANAGEMENT', 'WALLETS_MANAGEMENT', 'STORES_MANAGEMENT', 'EVENTS_MANAGEMENT', 'OFFERS_MANAGEMENT', 'STAFFS_MANAGEMENT', 'USERS_MANAGEMENT');
ALTER TABLE "public"."staffs" ALTER COLUMN "permissions" DROP DEFAULT;
ALTER TABLE "staffs" ALTER COLUMN "permissions" TYPE "StaffPermission_new"[] USING ("permissions"::text::"StaffPermission_new"[]);
ALTER TYPE "StaffPermission" RENAME TO "StaffPermission_old";
ALTER TYPE "StaffPermission_new" RENAME TO "StaffPermission";
DROP TYPE "public"."StaffPermission_old";
ALTER TABLE "staffs" ALTER COLUMN "permissions" SET DEFAULT ARRAY[]::"StaffPermission"[];
COMMIT;
