-- AlterTable
ALTER TABLE "live_streams" ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "users_oauth_tokens" ADD COLUMN     "stream_subscribers" INTEGER NOT NULL DEFAULT 0;
