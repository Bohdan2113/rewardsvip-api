-- CreateEnum
CREATE TYPE "public"."StoreChallengeType" AS ENUM ('QUEST', 'BOUNTY', 'CHALLENGE');

-- AlterTable
ALTER TABLE "public"."store_challenges" ADD COLUMN     "type" "public"."StoreChallengeType" NOT NULL DEFAULT 'CHALLENGE';
