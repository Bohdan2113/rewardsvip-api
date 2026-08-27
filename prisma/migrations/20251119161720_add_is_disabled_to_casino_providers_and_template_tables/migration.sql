-- AlterTable
ALTER TABLE "casino_providers" ADD COLUMN     "is_disabled" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "challenge_templates" ADD COLUMN     "is_disabled" BOOLEAN NOT NULL DEFAULT false;
