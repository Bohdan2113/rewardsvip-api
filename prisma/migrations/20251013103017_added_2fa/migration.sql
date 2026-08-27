-- AlterTable
ALTER TABLE "users" ADD COLUMN     "two_factor_email_enabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "two_factor_topt_backups" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "two_factor_topt_enabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "two_factor_topt_secret" TEXT;
