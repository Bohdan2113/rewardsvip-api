/*
  Warnings:

  - You are about to drop the `raffle_settings` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."raffle_settings" DROP CONSTRAINT "raffle_settings_raffle_id_fkey";

-- DropTable
DROP TABLE "public"."raffle_settings";
