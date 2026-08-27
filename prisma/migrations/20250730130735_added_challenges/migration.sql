/*
  Warnings:

  - You are about to drop the `challenge_template_providers` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `provider_id` to the `challenge_templates` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CheckType" AS ENUM ('MANUAL', 'AUTO');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ChallengeStatus" ADD VALUE 'IN_PROCESS';
ALTER TYPE "ChallengeStatus" ADD VALUE 'APPROVED';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ChallengeType" ADD VALUE 'SUBSCRIBE';
ALTER TYPE "ChallengeType" ADD VALUE 'ARBITRARY';

-- AlterEnum
ALTER TYPE "ProviderEnum" ADD VALUE 'Other';
