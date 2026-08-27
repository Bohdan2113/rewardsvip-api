-- CreateEnum
CREATE TYPE "public"."UserReference" AS ENUM ('CREATOR_DIRECT', 'SITE_DIRECT', 'EXTERNAL_MANUAL');

-- AlterTable
ALTER TABLE "public"."users" ADD COLUMN     "reference" "public"."UserReference" NOT NULL DEFAULT 'SITE_DIRECT';
