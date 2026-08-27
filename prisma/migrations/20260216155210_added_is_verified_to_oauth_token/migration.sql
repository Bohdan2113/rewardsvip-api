-- AlterTable
ALTER TABLE "users_oauth_tokens" ADD COLUMN     "is_verified" BOOLEAN NOT NULL DEFAULT false;
