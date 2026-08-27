-- AlterTable
ALTER TABLE "users_casino_connections" ADD COLUMN     "is_faux" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users_oauth_tokens" ADD COLUMN     "is_faux" BOOLEAN NOT NULL DEFAULT false;
